-- Profiles: one per account, created automatically on sign-up.
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  created_at timestamptz NOT NULL DEFAULT now()
);
REVOKE ALL ON public.profiles FROM anon, authenticated;
GRANT SELECT ON public.profiles TO authenticated;
GRANT UPDATE (role) ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- SECURITY DEFINER so policies on profiles can ask this without recursing.
CREATE FUNCTION public.is_admin() RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles WHERE id = (SELECT auth.uid()) AND role = 'admin'
  )
$$;
REVOKE EXECUTE ON FUNCTION public.is_admin() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated, service_role;

CREATE POLICY "Read own profile, admins read all" ON public.profiles
  FOR SELECT TO authenticated
  USING (id = (SELECT auth.uid()) OR (SELECT public.is_admin()));
CREATE POLICY "Update own profile, admins update any" ON public.profiles
  FOR UPDATE TO authenticated
  USING (id = (SELECT auth.uid()) OR (SELECT public.is_admin()))
  WITH CHECK (id = (SELECT auth.uid()) OR (SELECT public.is_admin()));

CREATE FUNCTION public.guard_profile_update() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  IF auth.role() IN ('anon', 'authenticated')
     AND NEW.role IS DISTINCT FROM OLD.role
     AND NOT public.is_admin() THEN
    RAISE EXCEPTION 'Only an admin can change roles.' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER profiles_guard_update BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.guard_profile_update();

-- The role is never read from anything the person signing up can send.
CREATE FUNCTION public.handle_new_user() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  INSERT INTO public.profiles (id) VALUES (NEW.id) ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM public, anon, authenticated;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
INSERT INTO public.profiles (id) SELECT id FROM auth.users ON CONFLICT (id) DO NOTHING;

-- Flights: public to read, admin to change.
REVOKE ALL ON public.flights FROM anon, authenticated;
GRANT SELECT ON public.flights TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.flights TO authenticated;
CREATE POLICY "Admins add flights" ON public.flights
  FOR INSERT TO authenticated WITH CHECK ((SELECT public.is_admin()));
CREATE POLICY "Admins change flights" ON public.flights
  FOR UPDATE TO authenticated
  USING ((SELECT public.is_admin())) WITH CHECK ((SELECT public.is_admin()));
CREATE POLICY "Admins delete flights" ON public.flights
  FOR DELETE TO authenticated USING ((SELECT public.is_admin()));

-- Bookings: owned by an account. Bookings made before accounts existed have no owner.
ALTER TABLE public.bookings
  ADD COLUMN user_id uuid DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE SET NULL;
-- Lets staff search by reference or name in the database, ignoring capitals and accents.
ALTER TABLE public.bookings
  ADD COLUMN search_text text GENERATED ALWAYS AS (
    lower(regexp_replace(
      normalize(reference || ' ' || first_name || ' ' || last_name, NFD),
      '[\u0300-\u036f]', '', 'g'
    ))
  ) STORED;
CREATE INDEX bookings_user_created_idx ON public.bookings (user_id, created_at DESC);

REVOKE ALL ON public.bookings FROM anon, authenticated;
GRANT SELECT, INSERT, DELETE ON public.bookings TO authenticated;
GRANT UPDATE (status, refund_processed) ON public.bookings TO authenticated;
CREATE POLICY "Read own bookings, admins read all" ON public.bookings
  FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) OR (SELECT public.is_admin()));
CREATE POLICY "Book for yourself only" ON public.bookings
  FOR INSERT TO authenticated WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY "Owner cancels, admin handles refunds" ON public.bookings
  FOR UPDATE TO authenticated
  USING (user_id = (SELECT auth.uid()) OR (SELECT public.is_admin()))
  WITH CHECK (user_id = (SELECT auth.uid()) OR (SELECT public.is_admin()));
CREATE POLICY "Admins delete bookings" ON public.bookings
  FOR DELETE TO authenticated USING ((SELECT public.is_admin()));

CREATE FUNCTION public.airport_time_zone(_code text) RETURNS text
LANGUAGE sql IMMUTABLE SET search_path = '' AS $$
  SELECT CASE _code
    WHEN 'CDG' THEN 'Europe/Paris'
    WHEN 'LHR' THEN 'Europe/London'
    WHEN 'JFK' THEN 'America/New_York'
    WHEN 'DXB' THEN 'Asia/Dubai'
    WHEN 'PEK' THEN 'Asia/Shanghai'
    WHEN 'HND' THEN 'Asia/Tokyo'
    WHEN 'SYD' THEN 'Australia/Sydney'
    ELSE 'Europe/Lisbon'
  END
$$;

-- A signed-in person can write to bookings directly, so price and rules are decided here.
CREATE FUNCTION public.guard_booking_insert() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
  outbound public.flights%ROWTYPE;
  inbound public.flights%ROWTYPE;
  cabin smallint;
  seats text[];
  fares integer;
BEGIN
  IF coalesce(auth.role(), '') NOT IN ('anon', 'authenticated') THEN
    RETURN NEW;
  END IF;

  NEW.id := gen_random_uuid();
  NEW.status := 'confirmed';
  NEW.refund_processed := false;
  NEW.cancelled_at := NULL;
  NEW.created_at := now();

  IF NEW.reference !~ '^TS[A-HJ-NP-Z2-9]{6}$' THEN
    RAISE EXCEPTION 'That booking reference is not valid.';
  END IF;

  SELECT * INTO outbound FROM public.flights WHERE id = NEW.outbound_flight_id AND active;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'That flight is no longer available.';
  END IF;
  IF outbound.departure_date IS NOT NULL AND outbound.departure_date <> NEW.departure_date THEN
    RAISE EXCEPTION 'This flight doesn''t run on that date.';
  END IF;
  IF NEW.departure_date + outbound.departure_time
     <= now() AT TIME ZONE public.airport_time_zone(outbound.origin_code) THEN
    RAISE EXCEPTION 'This flight has already departed.';
  END IF;
  fares := outbound.price_eur;

  IF NEW.return_flight_id IS NULL THEN
    NEW.return_date := NULL;
    NEW.return_seats := '{}';
  ELSE
    SELECT * INTO inbound FROM public.flights WHERE id = NEW.return_flight_id AND active;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'That flight is no longer available.';
    END IF;
    IF inbound.origin_code <> outbound.destination_code
       OR inbound.destination_code <> outbound.origin_code THEN
      RAISE EXCEPTION 'The return flight does not match your outbound route.';
    END IF;
    IF NEW.return_date IS NULL
       OR (inbound.departure_date IS NOT NULL AND inbound.departure_date <> NEW.return_date) THEN
      RAISE EXCEPTION 'The return flight doesn''t run on that date.';
    END IF;
    IF NEW.return_date + inbound.departure_time
       <= NEW.departure_date + outbound.arrival_day_offset + outbound.arrival_time THEN
      RAISE EXCEPTION 'The return flight leaves before your outbound flight lands.';
    END IF;
    fares := fares + inbound.price_eur;
  END IF;

  FOR seats, cabin IN
    SELECT NEW.outbound_seats, outbound.total_seats
    UNION ALL
    SELECT NEW.return_seats, inbound.total_seats WHERE NEW.return_flight_id IS NOT NULL
  LOOP
    IF cardinality(seats) <> NEW.passengers
       OR (SELECT count(DISTINCT s) FROM unnest(seats) AS s) <> NEW.passengers THEN
      RAISE EXCEPTION 'Choose one seat per passenger on each flight.';
    END IF;
    IF EXISTS (SELECT 1 FROM unnest(seats) AS s WHERE s !~ '^([1-9]|[12][0-9]|30)[A-F]$') THEN
      RAISE EXCEPTION 'One of those seats doesn''t exist.';
    END IF;
    IF EXISTS (
      SELECT 1 FROM unnest(seats) AS s
      WHERE (left(s, -1)::integer - 1) * 6 + ascii(right(s, 1)) - ascii('A') >= cabin
    ) THEN
      RAISE EXCEPTION 'One of those seats doesn''t exist.';
    END IF;
  END LOOP;

  SELECT coalesce(sum(CASE
      WHEN left(s, -1)::integer <= 5 THEN 150
      WHEN left(s, -1)::integer IN (10, 20) THEN 25
      ELSE 0
    END), 0)
  INTO NEW.seat_fee_eur
  FROM unnest(NEW.outbound_seats || NEW.return_seats) AS s;
  NEW.total_price_eur := fares * NEW.passengers + NEW.seat_fee_eur;

  RETURN NEW;
END $$;
CREATE TRIGGER bookings_guard_insert BEFORE INSERT ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.guard_booking_insert();

CREATE FUNCTION public.guard_booking_update() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  IF coalesce(auth.role(), '') NOT IN ('anon', 'authenticated') THEN
    RETURN NEW;
  END IF;
  IF NEW.status IS DISTINCT FROM OLD.status THEN
    IF OLD.user_id IS DISTINCT FROM auth.uid()
       OR OLD.status <> 'confirmed' OR NEW.status <> 'cancelled' THEN
      RAISE EXCEPTION 'Only the traveller can cancel a confirmed booking.' USING ERRCODE = '42501';
    END IF;
    NEW.cancelled_at := now();
  END IF;
  IF NEW.refund_processed IS DISTINCT FROM OLD.refund_processed
     AND (NOT public.is_admin() OR NEW.status <> 'cancelled') THEN
    RAISE EXCEPTION 'Only staff can mark refunds, on cancelled bookings.' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER bookings_guard_update BEFORE UPDATE ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.guard_booking_update();

-- Taken seats: seat numbers are public, the booking behind them is not.
REVOKE ALL ON public.booked_seats FROM anon, authenticated;
GRANT SELECT (flight_id, flight_date, seat) ON public.booked_seats TO anon, authenticated;
CREATE POLICY "Anyone can see which seats are taken" ON public.booked_seats
  FOR SELECT TO anon, authenticated USING (true);
-- Travellers cannot write this table; the booking trigger does it for them.
ALTER FUNCTION public.sync_booked_seats() SECURITY DEFINER;
REVOKE EXECUTE ON FUNCTION public.sync_booked_seats() FROM public, anon, authenticated;

COMMENT ON TABLE public.admins IS 'DEPRECATED: replaced by account sign-in and public.profiles';
COMMENT ON TABLE public.sign_in_attempts IS 'DEPRECATED: replaced by the built-in sign-in limits';
