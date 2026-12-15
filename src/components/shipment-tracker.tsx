import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import {
  ArrowRight,
  Check,
  CircleDot,
  Clock3,
  LoaderCircle,
  MapPin,
  Navigation,
  PackageCheck,
  Search,
  UserRound,
  Package,
} from "lucide-react";

import { formatMoney } from "@/lib/shipment-form";
import { shipmentStatuses } from "@/lib/shipment-status";

import { trackShipment } from "@/lib/tracking.functions";
import {
  formatShipmentDate,
  sampleTrackingNumbers,
  trackingNumberSchema,
  trackingResponseSchema,
  type Shipment,
} from "@/lib/tracking";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export function ShipmentTracker({ initialNumber = "" }: { initialNumber?: string }) {
  const [trackingNumber, setTrackingNumber] = useState(initialNumber);
  const [shipment, setShipment] = useState<Shipment | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const autoTracked = useRef(false);
  const lookup = useServerFn(trackShipment);

  const runLookup = useCallback(
    async (value: string) => {
      const parsed = trackingNumberSchema.safeParse(value);
      if (!parsed.success) {
        setError(parsed.error.issues[0]?.message ?? "Enter a valid tracking number.");
        setShipment(null);
        return;
      }

      setTrackingNumber(parsed.data);
      setLoading(true);
      setError("");
      try {
        const response = trackingResponseSchema.parse(await lookup({ data: { trackingNumber: parsed.data } }));
        if (response.error) {
          setError(response.error);
          setShipment(null);
        } else if (!response.shipment) {
          setError("No shipment matches that tracking number. Check the number and try again.");
          setShipment(null);
        } else {
          setShipment(response.shipment);
        }
      } catch {
        setError("We couldn’t load this shipment. Please try again.");
        setShipment(null);
      } finally {
        setLoading(false);
      }
    },
    [lookup],
  );

  useEffect(() => {
    if (initialNumber && !autoTracked.current) {
      autoTracked.current = true;
      void runLookup(initialNumber);
    }
  }, [initialNumber, runLookup]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void runLookup(trackingNumber);
  }

  return (
    <div>
      <div className="rounded-2xl border border-border bg-card p-5 shadow-tracker sm:p-7">
        <form onSubmit={submit} noValidate>
          <label htmlFor="tracking-number" className="text-sm font-extrabold text-foreground">
            Tracking number
          </label>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="tracking-number"
                value={trackingNumber}
                onChange={(event) => setTrackingNumber(event.target.value)}
                placeholder="SKY-123456"
                autoComplete="off"
                className="h-14 pl-12 text-base font-bold uppercase tracking-wide"
                aria-invalid={Boolean(error)}
                aria-describedby={error ? "tracking-error" : "tracking-help"}
              />
            </div>
            <Button type="submit" size="xl" disabled={loading} className="h-14 min-w-40 font-bold">
              {loading ? <LoaderCircle className="animate-spin" /> : <Navigation />}
              {loading ? "Locating…" : "Track shipment"}
            </Button>
          </div>
          {error ? (
            <p id="tracking-error" role="alert" className="mt-3 text-sm font-semibold text-destructive">
              {error}
            </p>
          ) : (
            <div id="tracking-help" className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-muted-foreground">
              <span>Try a sample shipment:</span>
              {sampleTrackingNumbers.map((number) => (
                <button
                  type="button"
                  key={number}
                  onClick={() => void runLookup(number)}
                  className="font-extrabold text-foreground underline decoration-primary/50 underline-offset-4 hover:text-primary"
                >
                  {number}
                </button>
              ))}
            </div>
          )}
        </form>
      </div>

      {loading && (
        <div className="mt-8 flex items-center justify-center gap-3 rounded-2xl border border-border bg-card p-10 text-sm font-semibold text-muted-foreground" role="status">
          <LoaderCircle className="size-5 animate-spin text-primary" /> Finding the latest tracking milestones…
        </div>
      )}

      {shipment && !loading && <TrackingResult shipment={shipment} />}
    </div>
  );
}

function TrackingResult({ shipment }: { shipment: Shipment }) {
  const delivered = shipment.status === "Delivered";

  return (
    <div className="mt-8 animate-enter overflow-hidden rounded-2xl border border-border bg-card shadow-card" aria-live="polite">
      <div className="technical-grid flex flex-col justify-between gap-5 border-b border-border bg-ink p-6 text-ink-foreground sm:flex-row sm:items-start sm:p-8">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-extrabold",
                delivered ? "bg-success text-success-foreground" : "bg-primary text-primary-foreground",
              )}
            >
              {delivered ? <Check className="size-3.5" /> : <CircleDot className="size-3.5" />}
              {shipment.status}
            </span>
            <span className="text-xs font-semibold text-ink-foreground/70">{shipment.service}</span>
          </div>
          <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.2em] text-ink-foreground/60">Your shipment</p>
          <h2 className="display-type mt-1 text-4xl tracking-wide text-ink-foreground">{shipment.tracking_number}</h2>
          <p className="mt-3 flex items-center gap-1.5 text-sm text-ink-foreground/70">
            <MapPin className="size-4 text-primary" /> Latest: {shipment.current_location}
          </p>
        </div>
        <div className="rounded-xl border border-ink-foreground/15 bg-ink-foreground/5 p-5 sm:text-right">
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-ink-foreground/60">
            {delivered ? "Delivery completed" : "Estimated delivery"}
          </p>
          <p className="mt-2 text-2xl font-extrabold text-ink-foreground">{formatShipmentDate(shipment.estimated_delivery)}</p>
        </div>
      </div>

      <ol aria-label="Delivery stages" className="grid grid-cols-2 gap-4 border-b border-border bg-secondary/40 p-6 sm:grid-cols-3 sm:p-8 lg:grid-cols-6">
        {shipmentStatuses.map((status, index) => {
          const current = shipmentStatuses.findIndex((value) => value === shipment.status);
          const complete = current >= index;
          return <li key={status} aria-current={status === shipment.status ? "step" : undefined} className="flex items-center gap-2 lg:flex-col lg:items-start">
            <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-extrabold", complete ? "bg-primary text-primary-foreground" : "border border-border bg-card text-muted-foreground")}>
              {complete ? <Check className="size-4" /> : String(index + 1).padStart(2, "0")}
            </span>
            <span className={cn("text-xs font-bold", complete ? "text-foreground" : "text-muted-foreground")}>{status}</span>
          </li>;
        })}
      </ol>

      <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[1.05fr_1.4fr]">
        <div>
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">Origin</p>
              <p className="mt-1 text-sm font-extrabold text-foreground">{shipment.origin}</p>
            </div>
            <ArrowRight className="size-5 shrink-0 text-primary" />
            <div className="text-right">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">Destination</p>
              <p className="mt-1 text-sm font-extrabold text-foreground">{shipment.destination}</p>
            </div>
          </div>
          <div className="mt-7">
            <div className="mb-2 flex items-center justify-between text-xs font-bold">
              <span className="text-muted-foreground">Journey progress</span>
              <span className="text-foreground">{shipment.progress}%</span>
            </div>
            <div
              className="h-2 overflow-hidden rounded-full bg-secondary"
              role="progressbar"
              aria-label="Shipment journey progress"
              aria-valuenow={shipment.progress}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${shipment.progress}%` }} />
            </div>
          </div>
          <div className="mt-7 rounded-xl bg-secondary/70 p-4">
            <p className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
              <Clock3 className="size-4 text-primary" /> Last updated {formatShipmentDate(shipment.updated_at, true)} UTC
            </p>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-extrabold text-foreground">Tracking history</h3>
          <ol className="mt-5">
            {shipment.events.map((event, index) => (
              <li key={`${event.occurred_at}-${event.status}`} className="relative flex gap-4 pb-6 last:pb-0">
                {index < shipment.events.length - 1 && (
                  <span className="absolute left-[15px] top-8 h-[calc(100%-1.5rem)] w-px bg-border" />
                )}
                <span
                  className={cn(
                    "relative z-10 mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full",
                    index === 0 ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground",
                  )}
                >
                  {index === 0 ? <PackageCheck className="size-4" /> : <Check className="size-4" />}
                </span>
                <div>
                  <p className="text-sm font-extrabold text-foreground">{event.status}</p>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">{event.description}</p>
                  <p className="mt-1 text-xs font-semibold text-muted-foreground">
                    {event.location} · {formatShipmentDate(event.occurred_at, true)} UTC
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {shipment.sender_name && <ShipmentDetails shipment={shipment} />}
    </div>
  );
}

function DetailList({ title, rows }: { title: string; rows: [string, string][] }) {
  return (
    <section aria-label={title} className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
      <div className="flex items-center gap-3 border-b border-border bg-primary-soft/60 px-5 py-4">
        <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">{title === "Shipment details" ? <Package className="size-4" /> : <UserRound className="size-4" />}</span>
        <h3 className="text-base font-extrabold text-foreground">{title}</h3>
      </div>
      <dl className="divide-y divide-border px-5">
        {rows.map(([label, value]) => (
          <div key={label} className="py-3.5">
            <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">{label}</dt>
            <dd className={cn("mt-1.5 min-w-0 break-words font-semibold text-foreground", label === "Name" || label === "Value" || label === "Shipping fee" ? "text-lg font-extrabold" : "text-sm")}>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function ShipmentDetails({ shipment }: { shipment: Shipment }) {
  const party = (
    name: string | null,
    country: string | null,
    address: string | null,
    email: string | null,
  ): [string, string][] => {
    const rows: [string, string][] = [
      ["Name", name ?? "—"],
      ["Country", country ?? "—"],
      ["Address", address ?? "—"],
    ];
    if (email) rows.push(["Email", email]);
    return rows;
  };

  return (
    <div className="grid gap-5 border-t border-border bg-secondary/40 p-6 sm:p-8 md:grid-cols-3">
      <DetailList
        title="Sender"
        rows={party(shipment.sender_name, shipment.sender_country, shipment.sender_address, shipment.sender_email)}
      />
      <DetailList
        title="Receiver"
        rows={party(
          shipment.receiver_name,
          shipment.receiver_country,
          shipment.receiver_address,
          shipment.receiver_email,
        )}
      />
      <DetailList
        title="Shipment details"
        rows={[
          ["Date", formatShipmentDate(shipment.shipment_date)],
          ["Currency", shipment.currency ?? "—"],
          ["Value", formatMoney(shipment.declared_value, shipment.currency)],
          ["Shipping fee", formatMoney(shipment.shipping_fee, shipment.currency)],
          [
            "Delivery time",
            shipment.delivery_days === null
              ? "—"
              : `${shipment.delivery_days} ${shipment.delivery_days === 1 ? "day" : "days"}`,
          ],
        ]}
      />
    </div>
  );
}
