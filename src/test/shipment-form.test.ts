import { describe, expect, it } from "vitest";

import { shipmentFormSchema } from "@/lib/shipment-form";

const valid = {
  senderName: "Ada Obi",
  senderCountry: "Nigeria",
  senderAddress: "12 Palm Street, Lagos",
  senderEmail: "",
  receiverName: "John Reed",
  receiverCountry: "United Kingdom",
  receiverAddress: "4 Mill Lane, Leeds",
  receiverEmail: "",
  service: "Air freight",
  currency: "USD",
  shipmentDate: "2026-12-16",
  declaredValue: "1200",
  shippingFee: "85.50",
  deliveryDays: "5",
};

describe("shipment creation form", () => {
  it("accepts a shipment without sender or receiver email", () => {
    const result = shipmentFormSchema.parse(valid);
    expect(result.shippingFee).toBe(85.5);
    expect(result.deliveryDays).toBe(5);
  });

  it("rejects an email that is filled in but invalid", () => {
    expect(shipmentFormSchema.safeParse({ ...valid, receiverEmail: "not-an-email" }).success).toBe(false);
  });

  it.each(["senderName", "senderCountry", "senderAddress", "receiverName", "receiverCountry", "receiverAddress"])(
    "requires %s",
    (field) => {
      expect(shipmentFormSchema.safeParse({ ...valid, [field]: "" }).success).toBe(false);
    },
  );

  it("requires value, shipping fee and days", () => {
    expect(shipmentFormSchema.safeParse({ ...valid, declaredValue: "" }).success).toBe(false);
    expect(shipmentFormSchema.safeParse({ ...valid, shippingFee: "" }).success).toBe(false);
    expect(shipmentFormSchema.safeParse({ ...valid, deliveryDays: "0" }).success).toBe(false);
  });
});
