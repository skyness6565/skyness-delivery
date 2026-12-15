import { useState } from "react";
import { queryOptions, useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { createFileRoute, Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, CalendarDays, LoaderCircle, Package, PackagePlus, Save, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogContent, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel } from "@/components/ui/alert-dialog";
import { listAdminShipments, updateShipmentStatus, deleteShipment } from "@/lib/admin-shipments.functions";
import { formatMoney } from "@/lib/shipment-form";
import { shipmentStatuses, type ShipmentStatusInput } from "@/lib/shipment-status";
import { formatShipmentDate } from "@/lib/tracking";
import { pageHead } from "@/lib/metadata";

export const adminShipmentsQuery = queryOptions({
  queryKey: ["admin", "shipments"],
  queryFn: () => listAdminShipments(),
});

export const Route = createFileRoute("/_authenticated/admin/")({
  loader: ({ context }) => (context.isAdmin ? context.queryClient.ensureQueryData(adminShipmentsQuery) : null),
  head: () => pageHead("Manage shipments", "Manage Skynessdelivery shipment status and tracking records."),
  component: AdminShipmentsPage,
  errorComponent: AdminShipmentsError,
  notFoundComponent: () => <p className="text-sm text-muted-foreground">This admin page doesn’t exist.</p>,
});

function AdminShipmentsError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="rounded-2xl border border-border bg-card p-8 text-center">
      <p className="text-sm font-semibold text-foreground">The shipments didn’t load.</p>
      <Button className="mt-4 font-bold" onClick={() => { void router.invalidate(); reset(); }}>Try again</Button>
    </div>
  );
}

function AdminShipmentsPage() {
  const { data } = useSuspenseQuery(adminShipmentsQuery);
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Shipment control centre</p>
          <h1 className="display-type mt-3 text-5xl text-foreground">Shipments</h1>
          <p className="mt-3 text-sm text-muted-foreground">Update the journey. Keep your customers informed.</p>
        </div>
        <Button asChild size="xl" className="font-bold"><Link to="/admin/new"><PackagePlus /> Create shipment</Link></Button>
      </div>
      {data.error && <p role="alert" className="mt-6 text-sm font-semibold text-destructive">{data.error}</p>}
      <div className="mt-8 grid gap-5">
        {data.shipments.map((shipment) => <ShipmentCard key={`${shipment.tracking_number}-${shipment.status}`} shipment={shipment} />)}
        {data.shipments.length === 0 && !data.error && (
          <div className="rounded-2xl border border-dashed border-border bg-card p-12 text-center">
            <Package className="mx-auto size-10 text-primary" />
            <p className="mt-4 text-sm text-muted-foreground">No shipments yet. Create the first one.</p>
          </div>
        )}
      </div>
    </>
  );
}

type AdminShipment = Awaited<ReturnType<typeof listAdminShipments>>["shipments"][number];

function ShipmentCard({ shipment }: { shipment: AdminShipment }) {
  const queryClient = useQueryClient();
  const update = useServerFn(updateShipmentStatus);
  const remove = useServerFn(deleteShipment);
  const [status, setStatus] = useState(shipment.status);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [notice, setNotice] = useState("");
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["admin", "shipments"] });
  const updateMutation = useMutation({
    mutationFn: async (input: ShipmentStatusInput) => {
      const result = await update({ data: input });
      if (result.error) throw new Error(result.error);
    },
    onSuccess: async () => { setNotice("Status updated."); await refresh(); },
  });
  const deleteMutation = useMutation({
    mutationFn: async () => {
      const result = await remove({ data: { trackingNumber: shipment.tracking_number } });
      if (result.error) throw new Error(result.error);
    },
    onSuccess: async () => { setConfirmDelete(false); await refresh(); },
  });
  const busy = updateMutation.isPending || deleteMutation.isPending;
  const error = updateMutation.error?.message;
  return (
    <article aria-label={`Shipment ${shipment.tracking_number}`} className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-ink px-6 py-4 text-ink-foreground">
        <div className="flex items-center gap-3"><Package className="size-5 text-primary" /><h2 className="text-lg font-extrabold tracking-wide">{shipment.tracking_number}</h2></div>
        <span className={shipment.status === "Delivered" ? "rounded-full bg-success px-3 py-1.5 text-xs font-extrabold text-success-foreground" : "rounded-full bg-primary px-3 py-1.5 text-xs font-extrabold text-primary-foreground"}>{shipment.status}</span>
      </div>
      <div className="grid gap-6 p-6 lg:grid-cols-[1fr_auto]">
        <div className="min-w-0">
          <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-4">
            <div><p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">From · Sender</p><p className="mt-2 break-words font-extrabold">{shipment.sender_name ?? "—"}</p><p className="mt-1 text-sm text-muted-foreground">{shipment.origin}</p></div>
            <ArrowRight className="size-5 text-primary" />
            <div><p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">To · Receiver</p><p className="mt-2 break-words font-extrabold">{shipment.receiver_name ?? "—"}</p><p className="mt-1 text-sm text-muted-foreground">{shipment.destination}</p></div>
          </div>
          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold text-muted-foreground">
            <span className="inline-flex items-center gap-2"><CalendarDays className="size-4 text-primary" />{formatShipmentDate(shipment.shipment_date ?? shipment.created_at)}</span>
            <span>Shipping fee <strong className="ml-2 text-foreground">{formatMoney(shipment.shipping_fee, shipment.currency)}</strong></span>
          </div>
        </div>
        <div className="rounded-xl bg-secondary/60 p-4 lg:w-80">
          <label htmlFor={`status-${shipment.tracking_number}`} className="text-xs font-extrabold text-foreground">Current shipping status</label>
          <select id={`status-${shipment.tracking_number}`} value={status} disabled={busy} onChange={(event) => { setStatus(event.target.value); setNotice(""); }} className="mt-2 h-11 w-full rounded-lg border border-input bg-background px-3 text-sm font-semibold text-foreground focus-visible:ring-2 focus-visible:ring-ring">
            {!shipmentStatuses.some((value) => value === status) && <option value={status}>{status}</option>}
            {shipmentStatuses.map((value) => <option key={value}>{value}</option>)}
          </select>
          <Button className="mt-3 w-full font-bold" disabled={busy || status === shipment.status} onClick={() => updateMutation.mutate({ trackingNumber: shipment.tracking_number, status: status as ShipmentStatusInput["status"] })}>
            {updateMutation.isPending ? <LoaderCircle className="animate-spin" /> : <Save />}{updateMutation.isPending ? "Saving…" : "Save status"}
          </Button>
          {error && <p role="alert" className="mt-2 text-xs text-destructive">{error}</p>}
          {notice && <p role="status" className="mt-2 text-xs text-success">{notice}</p>}
        </div>
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-border px-6 py-3">
        <Link to="/track" search={{ number: shipment.tracking_number }} target="_blank" className="inline-flex items-center gap-2 text-xs font-extrabold text-foreground hover:text-primary">View shipment details <ArrowUpRight className="size-4 text-primary" /></Link>
        <Button variant="ghost" size="sm" disabled={busy} className="text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={() => { deleteMutation.reset(); setConfirmDelete(true); }}><Trash2 /> Delete shipment</Button>
      </div>
      <AlertDialog open={confirmDelete} onOpenChange={(open) => { if (!deleteMutation.isPending) setConfirmDelete(open); }}>
        <AlertDialogContent>
          <AlertDialogTitle>Delete {shipment.tracking_number}?</AlertDialogTitle>
          <AlertDialogDescription>This permanently removes the shipment and its tracking history. The tracking code will no longer work on the visitor site. This cannot be undone.</AlertDialogDescription>
          {deleteMutation.error && <p role="alert" className="text-sm text-destructive">{deleteMutation.error.message}</p>}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteMutation.isPending}>Keep shipment</AlertDialogCancel>
            <Button disabled={deleteMutation.isPending} variant="destructive" onClick={() => deleteMutation.mutate()}>{deleteMutation.isPending ? "Deleting…" : "Permanently delete"}</Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </article>
  );
}
