CREATE TABLE public.shipments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tracking_number text NOT NULL UNIQUE CHECK (tracking_number ~ '^SKY-[0-9]{6}$'),
  origin text NOT NULL,
  destination text NOT NULL,
  service text NOT NULL CHECK (service IN ('Air freight', 'Ocean freight', 'Road freight')),
  status text NOT NULL CHECK (status IN ('In transit', 'Out for delivery', 'Delivered', 'Customs clearance')),
  estimated_delivery timestamptz,
  current_location text NOT NULL,
  progress integer NOT NULL DEFAULT 0 CHECK (progress BETWEEN 0 AND 100),
  updated_at timestamptz NOT NULL DEFAULT now()
);
REVOKE ALL ON public.shipments FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.shipments TO service_role;
ALTER TABLE public.shipments ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.tracking_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shipment_id uuid NOT NULL REFERENCES public.shipments(id) ON DELETE CASCADE,
  status text NOT NULL,
  description text NOT NULL,
  location text NOT NULL,
  occurred_at timestamptz NOT NULL
);
REVOKE ALL ON public.tracking_events FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.tracking_events TO service_role;
ALTER TABLE public.tracking_events ENABLE ROW LEVEL SECURITY;
CREATE INDEX tracking_events_shipment_time_idx ON public.tracking_events (shipment_id, occurred_at DESC);

CREATE FUNCTION public.track_shipment(_tracking_number text)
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
  events jsonb
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    s.tracking_number,
    s.origin,
    s.destination,
    s.service,
    s.status,
    s.estimated_delivery,
    s.current_location,
    s.progress,
    s.updated_at,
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
REVOKE ALL ON FUNCTION public.track_shipment(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.track_shipment(text) TO anon, authenticated, service_role;

INSERT INTO public.shipments (id, tracking_number, origin, destination, service, status, estimated_delivery, current_location, progress, updated_at) VALUES
  ('10000000-0000-4000-8000-000000000001', 'SKY-284731', 'Shanghai, CN', 'Rotterdam, NL', 'Ocean freight', 'In transit', '2026-12-28T09:00:00Z', 'Suez Canal, EG', 68, '2026-12-15T18:40:00Z'),
  ('10000000-0000-4000-8000-000000000002', 'SKY-913204', 'Chicago, US', 'London, GB', 'Air freight', 'Customs clearance', '2026-12-17T14:00:00Z', 'London Heathrow, GB', 86, '2026-12-15T20:15:00Z'),
  ('10000000-0000-4000-8000-000000000003', 'SKY-570826', 'Hamburg, DE', 'Manchester, GB', 'Road freight', 'Delivered', '2026-12-14T16:30:00Z', 'Manchester, GB', 100, '2026-12-14T15:42:00Z');

INSERT INTO public.tracking_events (shipment_id, status, description, location, occurred_at) VALUES
  ('10000000-0000-4000-8000-000000000001', 'In transit', 'Vessel departed the Suez Canal on schedule.', 'Suez Canal, EG', '2026-12-15T18:40:00Z'),
  ('10000000-0000-4000-8000-000000000001', 'Port departure', 'Container loaded and vessel departed.', 'Shanghai, CN', '2026-12-03T06:20:00Z'),
  ('10000000-0000-4000-8000-000000000001', 'Shipment received', 'Container received and export documents verified.', 'Shanghai, CN', '2026-12-01T10:05:00Z'),
  ('10000000-0000-4000-8000-000000000002', 'Customs clearance', 'Shipment is being reviewed by customs.', 'London Heathrow, GB', '2026-12-15T20:15:00Z'),
  ('10000000-0000-4000-8000-000000000002', 'Flight arrived', 'Cargo flight arrived at the destination airport.', 'London Heathrow, GB', '2026-12-15T16:05:00Z'),
  ('10000000-0000-4000-8000-000000000002', 'Flight departed', 'Shipment departed on its international cargo flight.', 'Chicago O’Hare, US', '2026-12-14T23:30:00Z'),
  ('10000000-0000-4000-8000-000000000002', 'Shipment received', 'Air cargo accepted and documents verified.', 'Chicago, US', '2026-12-14T12:10:00Z'),
  ('10000000-0000-4000-8000-000000000003', 'Delivered', 'Shipment delivered and proof of delivery recorded.', 'Manchester, GB', '2026-12-14T15:42:00Z'),
  ('10000000-0000-4000-8000-000000000003', 'Out for delivery', 'Shipment loaded onto the final delivery vehicle.', 'Manchester, GB', '2026-12-14T07:15:00Z'),
  ('10000000-0000-4000-8000-000000000003', 'Shipment received', 'Freight collected and road documents verified.', 'Hamburg, DE', '2026-12-12T09:30:00Z');