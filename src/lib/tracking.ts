import { z } from "zod";

export const trackingNumberSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^SKY-\d{6}$/, "Use a tracking number in the format SKY-123456.");

export const trackingEventSchema = z.object({
  status: z.string(),
  description: z.string(),
  location: z.string(),
  occurred_at: z.string(),
});

export const shipmentSchema = z.object({
  tracking_number: z.string(),
  origin: z.string(),
  destination: z.string(),
  service: z.string(),
  status: z.string(),
  estimated_delivery: z.string().nullable(),
  current_location: z.string(),
  progress: z.number(),
  updated_at: z.string(),
  sender_name: z.string().nullable(),
  sender_country: z.string().nullable(),
  sender_address: z.string().nullable(),
  sender_email: z.string().nullable(),
  receiver_name: z.string().nullable(),
  receiver_country: z.string().nullable(),
  receiver_address: z.string().nullable(),
  receiver_email: z.string().nullable(),
  currency: z.string().nullable(),
  shipment_date: z.string().nullable(),
  declared_value: z.number().nullable(),
  shipping_fee: z.number().nullable(),
  delivery_days: z.number().nullable(),
  events: z.array(trackingEventSchema),
});

export const trackingResponseSchema = z.object({
  shipment: shipmentSchema.nullable(),
  error: z.string().nullable(),
});

export type Shipment = z.infer<typeof shipmentSchema>;

export const sampleTrackingNumbers = ["SKY-284731", "SKY-913204", "SKY-570826"] as const;

export function formatShipmentDate(value: string | null, includeTime = false) {
  if (!value) return "To be confirmed";

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: includeTime ? undefined : "numeric",
    hour: includeTime ? "2-digit" : undefined,
    minute: includeTime ? "2-digit" : undefined,
    timeZone: "UTC",
  }).format(new Date(value));
}
