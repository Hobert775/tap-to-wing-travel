-- Every airport with a three-letter code, from the public-domain OurAirports list.
CREATE EXTENSION IF NOT EXISTS pg_trgm WITH SCHEMA extensions;

CREATE TABLE public.airports (
  iata_code text PRIMARY KEY,
  name text NOT NULL,
  city text NOT NULL,
  country text NOT NULL,
  country_code text NOT NULL,
  latitude double precision NOT NULL,
  longitude double precision NOT NULL,
  time_zone text NOT NULL,
  size_rank smallint NOT NULL,
  keywords text NOT NULL DEFAULT '',
  search_text text GENERATED ALWAYS AS (
    lower(regexp_replace(
      normalize(city || ' ' || name || ' ' || country || ' ' || iata_code || ' ' || keywords, NFD),
      '[\u0300-\u036f]', '', 'g'
    ))
  ) STORED
);
REVOKE ALL ON public.airports FROM anon, authenticated;
GRANT SELECT ON public.airports TO anon, authenticated;
GRANT ALL ON public.airports TO service_role;
ALTER TABLE public.airports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can look up airports" ON public.airports
  FOR SELECT TO anon, authenticated USING (true);

-- Type-ahead search: exact code first, then city, then anything containing the words,
-- then close spellings. Bigger airports come first within each group.
CREATE FUNCTION public.search_airports(_query text)
RETURNS SETOF public.airports
LANGUAGE sql STABLE SET search_path = public, extensions AS $$
  WITH q AS (
    SELECT left(public.name_key(_query), 60) AS term
  ), p AS (
    SELECT term, replace(replace(replace(term, '\', '\\'), '%', '\%'), '_', '\_') AS pattern FROM q
  )
  SELECT a.*
  FROM public.airports a, p
  WHERE length(p.term) >= 2
    AND (a.search_text LIKE '%' || p.pattern || '%'
      OR (length(p.term) >= 4 AND word_similarity(p.term, a.search_text) >= 0.45))
  ORDER BY
    (a.iata_code = upper(p.term)) DESC,
    (public.name_key(a.city) = p.term) DESC,
    (public.name_key(a.city) LIKE p.pattern || '%') DESC,
    (a.search_text LIKE '%' || p.pattern || '%') DESC,
    round(word_similarity(p.term, a.search_text)::numeric, 1) DESC,
    a.size_rank DESC,
    a.city, a.iata_code
  LIMIT 12
$$;

ALTER TABLE public.flights
  ADD COLUMN origin_time_zone text NOT NULL DEFAULT 'Europe/Lisbon',
  ADD COLUMN auto boolean NOT NULL DEFAULT false;

CREATE OR REPLACE FUNCTION public.airport_time_zone(_code text) RETURNS text
LANGUAGE sql STABLE SET search_path = '' AS $$
  SELECT coalesce((SELECT time_zone FROM public.airports WHERE iata_code = _code), 'Europe/Lisbon')
$$;

CREATE FUNCTION public.distance_km(_from text, _to text) RETURNS double precision
LANGUAGE sql STABLE SET search_path = '' AS $$
  SELECT 2 * 6371 * asin(least(1, sqrt(
    power(sin(radians(b.latitude - a.latitude) / 2), 2)
    + cos(radians(a.latitude)) * cos(radians(b.latitude))
      * power(sin(radians(b.longitude - a.longitude) / 2), 2))))
  FROM public.airports a, public.airports b
  WHERE a.iata_code = _from AND b.iata_code = _to
$$;

-- Nonstop time in the air and on the ground, to the nearest five minutes.
CREATE FUNCTION public.flight_minutes(_from text, _to text) RETURNS integer
LANGUAGE sql STABLE SET search_path = '' AS $$
  SELECT (round((public.distance_km(_from, _to) / 800 * 60 + 35) / 5) * 5)::integer
$$;

CREATE SEQUENCE public.auto_flight_number_seq START 10000;
REVOKE ALL ON SEQUENCE public.auto_flight_number_seq FROM anon, authenticated;

-- A route with no daily timetable gets three daily flights, estimated from the distance,
-- the first time anyone searches it. Callers choose only the two airports.
CREATE FUNCTION public.ensure_route_flights(_from text, _to text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  origin public.airports%ROWTYPE;
  destination public.airports%ROWTYPE;
  hub public.airports%ROWTYPE;
  direct double precision;
  via double precision;
  slot integer;
  seed integer;
  stop_count integer;
  minutes integer;
  departs time;
  arrives timestamp;
  sample_day date := current_date + 30;
BEGIN
  SELECT * INTO origin FROM public.airports WHERE iata_code = _from;
  IF NOT FOUND THEN RETURN; END IF;
  SELECT * INTO destination FROM public.airports WHERE iata_code = _to;
  IF NOT FOUND OR _from = _to THEN RETURN; END IF;

  -- Two people searching a new route at once must not both create it.
  PERFORM pg_advisory_xact_lock(hashtext('route:' || _from || _to));
  -- Withdrawn flights count too, so a route an admin took off sale stays off sale.
  IF EXISTS (
    SELECT 1 FROM public.flights
    WHERE origin_code = _from AND destination_code = _to AND departure_date IS NULL
  ) THEN
    RETURN;
  END IF;

  direct := public.distance_km(_from, _to);
  SELECT h.* INTO hub FROM public.airports h
  WHERE h.iata_code IN ('LIS', 'DXB', 'SIN', 'IST', 'JFK', 'LAX', 'PTY', 'ADD', 'HKG', 'GRU')
    AND h.iata_code NOT IN (_from, _to)
  ORDER BY public.distance_km(_from, h.iata_code) + public.distance_km(h.iata_code, _to)
  LIMIT 1;
  via := public.distance_km(_from, hub.iata_code) + public.distance_km(hub.iata_code, _to);

  FOR slot IN 1..3 LOOP
    seed := abs(hashtext(_from || _to || slot::text) % 1000);
    stop_count := CASE
      WHEN direct > 12000 THEN 1
      WHEN direct > 7000 AND slot = 2 THEN 1
      ELSE 0
    END;
    minutes := (round((CASE
      WHEN stop_count = 0 THEN direct / 800 * 60 + 35
      ELSE via / 800 * 60 + 170
    END) / 5) * 5)::integer;
    departs := make_time(
      (CASE slot WHEN 1 THEN 6 WHEN 2 THEN 12 ELSE 18 END) + seed % 3, (seed % 12) * 5, 0);
    arrives := (((sample_day + departs) AT TIME ZONE origin.time_zone)
      + make_interval(mins => minutes)) AT TIME ZONE destination.time_zone;

    INSERT INTO public.flights (
      flight_number, origin_code, origin_city, destination_code, destination_city,
      departure_time, arrival_time, arrival_day_offset, duration_minutes, stops, stop_cities,
      price_eur, aircraft, origin_time_zone, auto
    ) VALUES (
      'TS' || nextval('public.auto_flight_number_seq'),
      _from, origin.city, _to, destination.city,
      departs, arrives::time, arrives::date - sample_day, minutes, stop_count,
      CASE WHEN stop_count = 1 THEN hub.city END,
      greatest(29, round((30 + direct * 0.045)
        * (CASE slot WHEN 1 THEN 1.0 WHEN 2 THEN 0.88 ELSE 1.15 END)
        * (0.92 + (seed % 17) / 100.0)))::integer,
      CASE
        WHEN direct < 3500 THEN 'Airbus A321neo'
        WHEN direct < 8000 THEN 'Airbus A330-900neo'
        ELSE 'Airbus A350-900'
      END,
      origin.time_zone, true
    );
  END LOOP;
END $$;
REVOKE EXECUTE ON FUNCTION public.ensure_route_flights(text, text) FROM public;
GRANT EXECUTE ON FUNCTION public.ensure_route_flights(text, text) TO anon, authenticated, service_role;
