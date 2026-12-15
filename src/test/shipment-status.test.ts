import { describe, expect, it } from "vitest";
import { deleteShipmentSchema, updateShipmentStatusSchema } from "@/lib/shipment-status";

describe("shipment management inputs", () => {
  it.each(["Order received", "Processing", "Picked up", "In transit", "Out for delivery", "Delivered"])("allows the requested %s status", (status) => {
    expect(updateShipmentStatusSchema.parse({ trackingNumber: "SKY-123456", status }).status).toBe(status);
  });
  it("rejects unrecognized statuses", () => {
    expect(updateShipmentStatusSchema.safeParse({ trackingNumber: "SKY-123456", status: "Unknown" }).success).toBe(false);
  });
  it("requires a valid tracking code for deletion", () => {
    expect(deleteShipmentSchema.safeParse({ trackingNumber: "" }).success).toBe(false);
    expect(deleteShipmentSchema.parse({ trackingNumber: " sky-123456 " }).trackingNumber).toBe("SKY-123456");
  });
});