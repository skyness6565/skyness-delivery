import { useState, type FormEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowRight, MapPin, Search } from "lucide-react";

import { sampleTrackingNumbers, trackingNumberSchema } from "@/lib/tracking";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function QuickTrack() {
  const [trackingNumber, setTrackingNumber] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = trackingNumberSchema.safeParse(trackingNumber);
    if (!result.success) {
      setError(result.error.issues[0]?.message ?? "Enter a valid tracking number.");
      return;
    }
    setError("");
    void navigate({ to: "/track", search: { number: result.data } });
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-tracker sm:p-5">
      <div className="mb-4 flex items-center gap-2">
        <MapPin className="size-4 text-primary" />
        <p className="text-xs font-extrabold uppercase tracking-[0.13em] text-foreground">Shipment tracking</p>
      </div>
      <form onSubmit={submit} noValidate>
        <label htmlFor="home-tracking-number" className="sr-only">
          Tracking number
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="home-tracking-number"
              value={trackingNumber}
              onChange={(event) => setTrackingNumber(event.target.value)}
              placeholder="e.g. SKY-284731"
              autoComplete="off"
              className="h-12 pl-10 font-bold uppercase tracking-wide"
              aria-describedby={error ? "home-tracking-error" : "home-tracking-hint"}
              aria-invalid={Boolean(error)}
            />
          </div>
          <Button type="submit" size="xl" className="shrink-0 font-bold">
            Track now <ArrowRight />
          </Button>
        </div>
        {error ? (
          <p id="home-tracking-error" role="alert" className="mt-2 text-xs font-semibold text-destructive">
            {error}
          </p>
        ) : (
          <p id="home-tracking-hint" className="mt-3 text-[11px] leading-5 text-muted-foreground">
            Try a sample:{" "}
            <button
              type="button"
              onClick={() => setTrackingNumber(sampleTrackingNumbers[0])}
              className="font-extrabold text-foreground underline decoration-primary/50 underline-offset-4"
            >
              {sampleTrackingNumbers[0]}
            </button>
          </p>
        )}
      </form>
    </div>
  );
}
