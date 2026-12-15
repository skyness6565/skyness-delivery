import { z } from "zod";

export const shipmentServices = ["Air freight", "Ocean freight", "Road freight"] as const;

export const shipmentCurrencies = [
  "USD",
  "EUR",
  "GBP",
  "CAD",
  "AUD",
  "NGN",
  "GHS",
  "ZAR",
  "KES",
  "AED",
  "INR",
  "CNY",
  "JPY",
] as const;

const requiredText = (message: string, max = 120) => z.string().trim().min(2, message).max(max);

const optionalEmail = z
  .string()
  .trim()
  .max(255)
  .refine(
    (value) => value === "" || z.string().email().safeParse(value).success,
    "Enter a valid email address or leave it empty.",
  );

const amount = (message: string) =>
  z
    .string()
    .trim()
    .regex(/^\d{1,12}(\.\d{1,2})?$/, message)
    .transform(Number);

const partySchema = {
  name: requiredText("Enter the full name."),
  country: requiredText("Enter the country."),
  address: requiredText("Enter the house address.", 300),
};

export const shipmentFormSchema = z.object({
  senderName: partySchema.name,
  senderCountry: partySchema.country,
  senderAddress: partySchema.address,
  senderEmail: optionalEmail,
  receiverName: partySchema.name,
  receiverCountry: partySchema.country,
  receiverAddress: partySchema.address,
  receiverEmail: optionalEmail,
  service: z.enum(shipmentServices),
  currency: z.enum(shipmentCurrencies),
  shipmentDate: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Choose the shipment date.")
    .refine((value) => !Number.isNaN(Date.parse(`${value}T00:00:00Z`)), "Choose a valid shipment date."),
  declaredValue: amount("Enter the value as a number, e.g. 250 or 250.50."),
  shippingFee: amount("Enter the shipping fee as a number, e.g. 45 or 45.50."),
  deliveryDays: z
    .string()
    .trim()
    .regex(/^\d{1,3}$/, "Enter the delivery time in whole days.")
    .transform(Number)
    .refine((days) => days >= 1 && days <= 365, "Delivery days must be between 1 and 365."),
});

export type ShipmentFormInput = z.input<typeof shipmentFormSchema>;
export type ShipmentFormField = keyof ShipmentFormInput;

export function formatMoney(value: number | null, currency: string | null) {
  if (value === null) return "—";
  if (!currency) return value.toFixed(2);
  try {
    return new Intl.NumberFormat("en", { style: "currency", currency }).format(value);
  } catch {
    return `${currency} ${value.toFixed(2)}`;
  }
}
