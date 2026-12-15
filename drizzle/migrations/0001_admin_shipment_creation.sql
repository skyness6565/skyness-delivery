CREATE TYPE public.app_role AS ENUM ('admin', 'user');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read their own roles" ON public.user_roles
  FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));

CREATE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role
  )
$$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

CREATE FUNCTION public.assign_first_admin()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.user_roles (user_id, role)
  SELECT NEW.id, 'admin'
  WHERE NOT EXISTS (SELECT 1 FROM public.user_roles WHERE role = 'admin');
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.assign_first_admin() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER assign_first_admin_on_signup
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.assign_first_admin();

ALTER TABLE public.shipments
  ADD COLUMN sender_name text,
  ADD COLUMN sender_country text,
  ADD COLUMN sender_address text,
  ADD COLUMN sender_email text,
  ADD COLUMN receiver_name text,
  ADD COLUMN receiver_country text,
  ADD COLUMN receiver_address text,
  ADD COLUMN receiver_email text,
  ADD COLUMN currency text,
  ADD COLUMN shipment_date date,
  ADD COLUMN declared_value numeric(14,2) CHECK (declared_value >= 0),
  ADD COLUMN shipping_fee numeric(14,2) CHECK (shipping_fee >= 0),
  ADD COLUMN delivery_days integer CHECK (delivery_days BETWEEN 1 AND 365),
  ADD COLUMN created_by uuid,
  ADD COLUMN created_at timestamptz NOT NULL DEFAULT now();

ALTER TABLE public.shipments DROP CONSTRAINT IF EXISTS shipments_status_check;
ALTER TABLE public.shipments ADD CONSTRAINT shipments_status_check
  CHECK (status IN ('Processing', 'In transit', 'Out for delivery', 'Delivered', 'Customs clearance'));

CREATE INDEX shipments_created_at_idx ON public.shipments (created_at DESC, id);

GRANT SELECT, INSERT ON public.shipments TO authenticated;
GRANT SELECT, INSERT ON public.tracking_events TO authenticated;

CREATE POLICY "Admins can view shipments" ON public.shipments
  FOR SELECT TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Admins can create shipments" ON public.shipments
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Admins can view tracking events" ON public.tracking_events
  FOR SELECT TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Admins can create tracking events" ON public.tracking_events
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

CREATE FUNCTION public.create_shipment(
  _sender_name text,
  _sender_country text,
  _sender_address text,
  _sender_email text,
  _receiver_name text,
  _receiver_country text,
  _receiver_address text,
  _receiver_email text,
  _service text,
  _currency text,
  _shipment_date date,
  _declared_value numeric,
  _shipping_fee numeric,
  _delivery_days integer
)
RETURNS text
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  _number text;
  _id uuid;
  _attempt integer := 0;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Only admins can create shipments' USING ERRCODE = '42501';
  END IF;

  LOOP
    _attempt := _attempt + 1;
    _number := 'SKY-' || lpad(floor(random() * 1000000)::integer::text, 6, '0');
    BEGIN
      INSERT INTO public.shipments (
        tracking_number, origin, destination, service, status, estimated_delivery,
        current_location, progress, updated_at,
        sender_name, sender_country, sender_address, sender_email,
        receiver_name, receiver_country, receiver_address, receiver_email,
        currency, shipment_date, declared_value, shipping_fee, delivery_days, created_by
      ) VALUES (
        _number, _sender_country, _receiver_country, _service, 'Processing',
        (_shipment_date + _delivery_days)::timestamp AT TIME ZONE 'UTC',
        _sender_country, 5, now(),
        _sender_name, _sender_country, _sender_address, NULLIF(trim(_sender_email), ''),
        _receiver_name, _receiver_country, _receiver_address, NULLIF(trim(_receiver_email), ''),
        _currency, _shipment_date, _declared_value, _shipping_fee, _delivery_days, auth.uid()
      )
      RETURNING id INTO _id;
      EXIT;
    EXCEPTION WHEN unique_violation THEN
      IF _attempt >= 25 THEN
        RAISE;
      END IF;
    END;
  END LOOP;

  INSERT INTO public.tracking_events (shipment_id, status, description, location, occurred_at)
  VALUES (_id, 'Shipment created', 'Shipment details registered and awaiting dispatch.', _sender_country, now());

  RETURN _number;
END;
$$;
REVOKE ALL ON FUNCTION public.create_shipment(text, text, text, text, text, text, text, text, text, text, date, numeric, numeric, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_shipment(text, text, text, text, text, text, text, text, text, text, date, numeric, numeric, integer) TO authenticated, service_role;

CREATE FUNCTION public.get_shipment_tracking(_tracking_number text)
RETURNS TABLE (
  tracking_number text,
  origin text,
  destination text,
  service text,
  status text,
  estimated_delivery timestamptz,
  current_location text,
  progress integer,
  updated_at timestamptz,
  sender_name text,
  sender_country text,
  sender_address text,
  sender_email text,
  receiver_name text,
  receiver_country text,
  receiver_address text,
  receiver_email text,
  currency text,
  shipment_date date,
  declared_value numeric,
  shipping_fee numeric,
  delivery_days integer,
  events jsonb
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    s.tracking_number, s.origin, s.destination, s.service, s.status, s.estimated_delivery,
    s.current_location, s.progress, s.updated_at,
    s.sender_name, s.sender_country, s.sender_address, s.sender_email,
    s.receiver_name, s.receiver_country, s.receiver_address, s.receiver_email,
    s.currency, s.shipment_date, s.declared_value, s.shipping_fee, s.delivery_days,
    COALESCE((
      SELECT jsonb_agg(
        jsonb_build_object(
          'status', e.status,
          'description', e.description,
          'location', e.location,
          'occurred_at', e.occurred_at
        ) ORDER BY e.occurred_at DESC
      )
      FROM public.tracking_events e
      WHERE e.shipment_id = s.id
    ), '[]'::jsonb) AS events
  FROM public.shipments s
  WHERE s.tracking_number = upper(trim(_tracking_number))
  LIMIT 1;
$$;
REVOKE ALL ON FUNCTION public.get_shipment_tracking(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_shipment_tracking(text) TO anon, authenticated, service_role;

COMMENT ON FUNCTION public.track_shipment(text) IS 'DEPRECATED: replaced by get_shipment_tracking';