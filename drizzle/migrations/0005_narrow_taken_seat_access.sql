-- The seat map only needs upcoming flights on sale. Yesterday is included because
-- a departure date is local, and some airports are still on the previous day.
ALTER POLICY "Anyone can see which seats are taken" ON public.booked_seats
  USING (
    flight_date >= current_date - 1
    AND flight_id IN (SELECT id FROM public.flights WHERE active)
  );
ALTER POLICY "Anyone can see which seats are taken" ON public.booked_seats
  RENAME TO "Taken seats on upcoming flights are visible";
