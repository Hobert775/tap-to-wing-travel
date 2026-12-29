CREATE OR REPLACE FUNCTION public.search_airports(_query text)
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
    a.size_rank DESC,
    similarity(p.term, public.name_key(a.city)) DESC,
    word_similarity(p.term, a.search_text) DESC,
    a.city, a.iata_code
  LIMIT 12
$$;
