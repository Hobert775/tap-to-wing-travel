ALTER TABLE public.bookings
  ADD COLUMN outbound_seats text[] NOT NULL DEFAULT '{}',
  ADD COLUMN return_seats text[] NOT NULL DEFAULT '{}',
  ADD COLUMN seat_fee_eur integer NOT NULL DEFAULT 0 CHECK (seat_fee_eur >= 0);

-- One row per taken seat. The primary key stops two bookings from holding the same seat.
CREATE TABLE public.booked_seats (
  flight_id uuid NOT NULL REFERENCES public.flights(id),
  flight_date date NOT NULL,
  seat text NOT NULL CHECK (seat ~ '^([1-9]|[12][0-9]|30)[A-F]$'),
  booking_id uuid NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  PRIMARY KEY (flight_id, flight_date, seat)
);
CREATE INDEX booked_seats_booking_idx ON public.booked_seats (booking_id);
-- Server code only.
GRANT ALL ON public.booked_seats TO service_role;
ALTER TABLE public.booked_seats ENABLE ROW LEVEL SECURITY;

-- Keeps taken seats in step with bookings, inside the same transaction.
CREATE FUNCTION public.sync_booked_seats() RETURNS trigger
LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF TG_OP = 'UPDATE' THEN
    DELETE FROM public.booked_seats WHERE booking_id = NEW.id;
  END IF;
  IF NEW.status = 'confirmed' THEN
    INSERT INTO public.booked_seats (flight_id, flight_date, seat, booking_id)
    SELECT NEW.outbound_flight_id, NEW.departure_date, s, NEW.id FROM unnest(NEW.outbound_seats) AS s;
    IF NEW.return_flight_id IS NOT NULL THEN
      INSERT INTO public.booked_seats (flight_id, flight_date, seat, booking_id)
      SELECT NEW.return_flight_id, NEW.return_date, s, NEW.id FROM unnest(NEW.return_seats) AS s;
    END IF;
  END IF;
  RETURN NEW;
END $$;

CREATE TRIGGER bookings_sync_seats
AFTER INSERT OR UPDATE OF status, outbound_seats, return_seats ON public.bookings
FOR EACH ROW EXECUTE FUNCTION public.sync_booked_seats();