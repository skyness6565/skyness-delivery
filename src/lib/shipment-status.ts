import { z } from "zod";
import { trackingNumberSchema } from "./tracking";

export const shipmentStatuses = ["Order received", "Processing", "Picked up", "In transit", "Out for delivery", "Delivered"] as const;
export const updateShipmentStatusSchema = z.object({
  trackingNumber: trackingNumberSchema,
  status: z.enum(shipmentStatuses),
});
export const deleteShipmentSchema = z.object({ trackingNumber: trackingNumberSchema });
export type ShipmentStatusInput = z.infer<typeof updateShipmentStatusSchema>;