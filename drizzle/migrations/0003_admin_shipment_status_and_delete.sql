ALTER TABLE public.shipments DROP CONSTRAINT shipments_status_check;
ALTER TABLE public.shipments ADD CONSTRAINT shipments_status_check CHECK (status IN ('Order received','Processing','Picked up','In transit','Out for delivery','Delivered','Customs clearance'));
GRANT UPDATE (status, progress, updated_at, current_location), DELETE ON public.shipments TO authenticated;
CREATE POLICY "Admins can update shipments" ON public.shipments FOR UPDATE TO authenticated USING ((SELECT public.has_role(auth.uid(), 'admin'))) WITH CHECK ((SELECT public.has_role(auth.uid(), 'admin')));
CREATE POLICY "Admins can delete shipments" ON public.shipments FOR DELETE TO authenticated USING ((SELECT public.has_role(auth.uid(), 'admin')));
CREATE OR REPLACE FUNCTION public.update_shipment_status(_tracking_number text, _status text) RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE _shipment public.shipments%ROWTYPE; _progress integer;
BEGIN
 IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'Only admins can update shipments' USING ERRCODE='42501'; END IF;
 _progress := CASE _status WHEN 'Order received' THEN 0 WHEN 'Processing' THEN 20 WHEN 'Picked up' THEN 40 WHEN 'In transit' THEN 65 WHEN 'Out for delivery' THEN 85 WHEN 'Delivered' THEN 100 ELSE NULL END;
 IF _progress IS NULL THEN RAISE EXCEPTION 'Invalid shipment status' USING ERRCODE='22023'; END IF;
 SELECT * INTO _shipment FROM public.shipments WHERE tracking_number=upper(trim(_tracking_number)) FOR UPDATE;
 IF NOT FOUND THEN RETURN false; END IF;
 IF _shipment.status = _status THEN RETURN true; END IF;
 UPDATE public.shipments SET status=_status, progress=_progress, updated_at=now(), current_location=CASE WHEN _status IN ('Out for delivery','Delivered') THEN destination WHEN _status IN ('Order received','Processing','Picked up') THEN origin ELSE current_location END WHERE id=_shipment.id;
 INSERT INTO public.tracking_events(shipment_id,status,description,location,occurred_at) SELECT id,_status,'Shipment status updated to ' || lower(_status) || '.',current_location,now() FROM public.shipments WHERE id=_shipment.id;
 RETURN true;
END; $$;
REVOKE ALL ON FUNCTION public.update_shipment_status(text,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.update_shipment_status(text,text) TO authenticated;
CREATE OR REPLACE FUNCTION public.delete_shipment(_tracking_number text) RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path=public AS $$
DECLARE _id uuid;
BEGIN
 IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'Only admins can delete shipments' USING ERRCODE='42501'; END IF;
 DELETE FROM public.shipments WHERE tracking_number=upper(trim(_tracking_number)) RETURNING id INTO _id;
 RETURN _id IS NOT NULL;
END; $$;
REVOKE ALL ON FUNCTION public.delete_shipment(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.delete_shipment(text) TO authenticated;