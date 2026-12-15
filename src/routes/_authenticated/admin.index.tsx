import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { ArrowUpRight, PackagePlus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { listAdminShipments } from "@/lib/admin-shipments.functions";
import { formatMoney } from "@/lib/shipment-form";
import { formatShipmentDate } from "@/lib/tracking";

export const adminShipmentsQuery = queryOptions({
  queryKey: ["admin", "shipments"],
  queryFn: () => listAdminShipments(),
});

export const Route = createFileRoute("/_authenticated/admin/")({
  loader: ({ context }) => (context.isAdmin ? context.queryClient.ensureQueryData(adminShipmentsQuery) : null),
  component: AdminShipmentsPage,
  errorComponent: AdminShipmentsError,
  notFoundComponent: () => <p className="text-sm text-muted-foreground">This admin page doesn’t exist.</p>,
});

function AdminShipmentsError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="rounded-2xl border border-border bg-card p-8 text-center">
      <p className="text-sm font-semibold text-foreground">The shipments didn’t load.</p>
      <Button
        className="mt-4 font-bold"
        onClick={() => {
          void router.invalidate();
          reset();
        }}
      >
        Try again
      </Button>
    </div>
  );
}

function AdminShipmentsPage() {
  const { data } = useSuspenseQuery(adminShipmentsQuery);

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Admin</p>
          <h1 className="display-type mt-3 text-5xl text-foreground">Shipments</h1>
        </div>
        <Button asChild size="xl" className="font-bold">
          <Link to="/admin/new">
            <PackagePlus /> Create shipment
          </Link>
        </Button>
      </div>

      {data.error && (
        <p role="alert" className="mt-6 text-sm font-semibold text-destructive">
          {data.error}
        </p>
      )}

      <div className="mt-8 overflow-x-auto rounded-2xl border border-border bg-card shadow-card">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-border text-[11px] uppercase tracking-[0.1em] text-muted-foreground">
            <tr>
              <th className="px-5 py-4 font-bold">Tracking code</th>
              <th className="px-5 py-4 font-bold">Sender</th>
              <th className="px-5 py-4 font-bold">Receiver</th>
              <th className="px-5 py-4 font-bold">Date</th>
              <th className="px-5 py-4 font-bold">Shipping fee</th>
              <th className="px-5 py-4 font-bold">Status</th>
              <th className="px-5 py-4" />
            </tr>
          </thead>
          <tbody>
            {data.shipments.map((shipment) => (
              <tr key={shipment.tracking_number} className="border-b border-border last:border-0">
                <td className="px-5 py-4 font-extrabold text-foreground">{shipment.tracking_number}</td>
                <td className="px-5 py-4">
                  <span className="block font-semibold text-foreground">{shipment.sender_name ?? "—"}</span>
                  <span className="text-xs text-muted-foreground">{shipment.origin}</span>
                </td>
                <td className="px-5 py-4">
                  <span className="block font-semibold text-foreground">{shipment.receiver_name ?? "—"}</span>
                  <span className="text-xs text-muted-foreground">{shipment.destination}</span>
                </td>
                <td className="px-5 py-4 text-muted-foreground">
                  {formatShipmentDate(shipment.shipment_date ?? shipment.created_at)}
                </td>
                <td className="px-5 py-4 text-muted-foreground">
                  {formatMoney(shipment.shipping_fee, shipment.currency)}
                </td>
                <td className="px-5 py-4">
                  <span className="rounded-full bg-primary-soft px-2.5 py-1 text-xs font-extrabold text-primary">
                    {shipment.status}
                  </span>
                </td>
                <td className="px-5 py-4 text-right">
                  <Link
                    to="/track"
                    search={{ number: shipment.tracking_number }}
                    target="_blank"
                    className="inline-flex items-center gap-1 text-xs font-extrabold text-foreground hover:text-primary"
                  >
                    View <ArrowUpRight className="size-3.5 text-primary" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {data.shipments.length === 0 && !data.error && (
          <p className="p-10 text-center text-sm text-muted-foreground">No shipments yet. Create the first one.</p>
        )}
      </div>
    </>
  );
}
