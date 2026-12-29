GRANT INSERT ON public.bookings TO anon;
CREATE POLICY "Guests book without an account" ON public.bookings
  FOR INSERT TO anon WITH CHECK (user_id IS NULL);

-- Last names match regardless of capitals, accents or extra spaces.
CREATE FUNCTION public.name_key(_name text) RETURNS text
LANGUAGE sql IMMUTABLE SET search_path = '' AS $$
  SELECT lower(regexp_replace(
    btrim(regexp_replace(normalize(_name, NFD), '[\u0300-\u036f]', '', 'g')),
    '\s+', ' ', 'g'
  ))
$$;

-- Guests have no identity for row rules to check, so these two functions are their only way in.
-- Both need the reference and the last name, and never open another account's booking.
CREATE FUNCTION public.lookup_booking(_reference text, _last_name text)
RETURNS SETOF public.bookings
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT * FROM public.bookings
  WHERE reference = upper(btrim(_reference))
    AND public.name_key(last_name) = public.name_key(_last_name)
    AND (user_id IS NULL OR user_id = auth.uid())
$$;

CREATE FUNCTION public.cancel_booking(_reference text, _last_name text) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  UPDATE public.bookings SET status = 'cancelled', cancelled_at = now()
  WHERE reference = upper(btrim(_reference))
    AND public.name_key(last_name) = public.name_key(_last_name)
    AND (user_id IS NULL OR user_id = auth.uid())
    AND status = 'confirmed';
  RETURN FOUND;
END $$;

REVOKE EXECUTE ON FUNCTION public.lookup_booking(text, text) FROM public;
REVOKE EXECUTE ON FUNCTION public.cancel_booking(text, text) FROM public;
GRANT EXECUTE ON FUNCTION public.lookup_booking(text, text) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.cancel_booking(text, text) TO anon, authenticated, service_role;

-- Direct updates by a signed-in person follow these rules; cancel_booking checks its own.
CREATE OR REPLACE FUNCTION public.guard_booking_update() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  IF current_user NOT IN ('anon', 'authenticated') THEN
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
