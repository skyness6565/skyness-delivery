import { createServerFn } from "@tanstack/react-start";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { shipmentFormSchema, type ShipmentFormInput } from "./shipment-form";
import { deleteShipmentSchema, updateShipmentStatusSchema, type ShipmentStatusInput } from "./shipment-status";

// Every function here runs as the signed-in caller, so the database's admin-only rules decide access.

export const getAdminAccess = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    return { isAdmin: !error && data === true };
  });

export const listAdminShipments = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("shipments")
      .select(
        "tracking_number, sender_name, receiver_name, origin, destination, status, currency, shipping_fee, shipment_date, created_at",
      )
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .limit(100);

    if (error) {
      console.error("listAdminShipments failed", error.message);
      return { shipments: [], error: "We couldn’t load the shipments. Please try again." };
    }
    return { shipments: data, error: null };
  });

export const createShipment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: ShipmentFormInput) => shipmentFormSchema.parse(data))
  .handler(async ({ data, context }) => {
    const { data: trackingNumber, error } = await context.supabase.rpc("create_shipment", {
      _sender_name: data.senderName,
      _sender_country: data.senderCountry,
      _sender_address: data.senderAddress,
      _sender_email: data.senderEmail,
      _receiver_name: data.receiverName,
      _receiver_country: data.receiverCountry,
      _receiver_address: data.receiverAddress,
      _receiver_email: data.receiverEmail,
      _service: data.service,
      _currency: data.currency,
      _shipment_date: data.shipmentDate,
      _declared_value: data.declaredValue,
      _shipping_fee: data.shippingFee,
      _delivery_days: data.deliveryDays,
    });

    if (error || !trackingNumber) {
      console.error("createShipment failed", error?.message);
      return {
        trackingNumber: null,
        error:
          error?.code === "42501"
            ? "Only an admin can create shipments."
            : "The shipment could not be created. Please try again.",
      };
    }
    return { trackingNumber, error: null };
  });

export const updateShipmentStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: ShipmentStatusInput) => updateShipmentStatusSchema.parse(data))
  .handler(async ({ data, context }) => {
    const { data: updated, error } = await context.supabase.rpc("update_shipment_status", {
      _tracking_number: data.trackingNumber, _status: data.status,
    });
    if (error) console.error("updateShipmentStatus failed", error.message);
    return { error: error ? "The status could not be updated. Please try again." : !updated ? "This shipment no longer exists." : null };
  });

export const deleteShipment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { trackingNumber: string }) => deleteShipmentSchema.parse(data))
  .handler(async ({ data, context }) => {
    const { data: deleted, error } = await context.supabase.rpc("delete_shipment", { _tracking_number: data.trackingNumber });
    if (error) console.error("deleteShipment failed", error.message);
    return { error: error ? "The shipment could not be deleted. Please try again." : !deleted ? "This shipment no longer exists." : null };
  });
