-- Admin accounts. Server code only; the password is stored as a salted hash.
CREATE TABLE public.admins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE CHECK (email = lower(email)),
  name text NOT NULL,
  password_hash text,
  session_version integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now()
);
REVOKE ALL ON public.admins FROM anon, authenticated;
GRANT ALL ON public.admins TO service_role;
ALTER TABLE public.admins ENABLE ROW LEVEL SECURITY;
-- Mock admin. Its password is taken from a private secret at first sign-in.
INSERT INTO public.admins (email, name) VALUES ('admin@tapsky.example', 'TAPSKY Admin');

-- Limits repeated wrong sign-in attempts.
CREATE TABLE public.sign_in_attempts (
  key text PRIMARY KEY,
  attempts integer NOT NULL,
  window_start timestamptz NOT NULL DEFAULT now()
);
REVOKE ALL ON public.sign_in_attempts FROM anon, authenticated;
GRANT ALL ON public.sign_in_attempts TO service_role;
ALTER TABLE public.sign_in_attempts ENABLE ROW LEVEL SECURITY;

CREATE FUNCTION public.take_sign_in_attempt(_key text, _limit integer, _window interval)
RETURNS boolean LANGUAGE sql SET search_path = '' AS $$
  INSERT INTO public.sign_in_attempts AS a (key, attempts) VALUES (_key, 1)
  ON CONFLICT (key) DO UPDATE SET
    attempts = CASE WHEN a.window_start < now() - _window THEN 1 ELSE a.attempts + 1 END,
    window_start = CASE WHEN a.window_start < now() - _window THEN now() ELSE a.window_start END
  RETURNING a.attempts <= _limit;
$$;
REVOKE EXECUTE ON FUNCTION public.take_sign_in_attempt(text, integer, interval) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.take_sign_in_attempt(text, integer, interval) TO service_role;

-- Flights: seats on board, one-off dates, and removal from sale without losing booking history.
ALTER TABLE public.flights
  ADD COLUMN departure_date date,
  ADD COLUMN total_seats smallint NOT NULL DEFAULT 180 CHECK (total_seats BETWEEN 6 AND 180),
  ADD COLUMN active boolean NOT NULL DEFAULT true,
  ADD COLUMN created_at timestamptz NOT NULL DEFAULT now();

ALTER TABLE public.bookings
  ADD COLUMN refund_processed boolean NOT NULL DEFAULT false;