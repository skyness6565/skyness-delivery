import { createFileRoute } from "@tanstack/react-router";
import { Bell, FileSearch, MapPinned } from "lucide-react";
import { z } from "zod";

import { pageHead } from "@/lib/metadata";
import { PageHero } from "@/components/page-hero";
import { ShipmentTracker } from "@/components/shipment-tracker";

export const Route = createFileRoute("/track")({
  validateSearch: z.object({ number: z.string().optional() }),
  head: () =>
    pageHead(
      "Track Your Shipment",
      "Track a Skynessdelivery shipment by number and see its current location, journey progress and latest delivery milestones.",
    ),
  component: TrackPage,
});

function TrackPage() {
  const { number } = Route.useSearch();

  return (
    <>
      <PageHero
        eyebrow="Shipment visibility"
        title="Where’s my shipment?"
        description="Enter your Skynessdelivery tracking number for the latest location, transport status and delivery history."
      />
      <section className="py-12 lg:py-16">
        <div className="site-container max-w-6xl">
          <ShipmentTracker initialNumber={number ?? ""} />
        </div>
      </section>
      <section className="border-t border-border bg-secondary/50 py-16">
        <div className="site-container grid gap-8 md:grid-cols-3">
          {[
            { icon: FileSearch, title: "One number, full history", text: "See the current shipment status and the milestones already completed." },
            { icon: MapPinned, title: "Latest known location", text: "Find the most recent handling location and the planned destination." },
            { icon: Bell, title: "Meaningful updates", text: "Check back for new transport, customs and final-delivery milestones." },
          ].map((item) => (
            <article key={item.title} className="flex gap-4">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-card text-primary shadow-sm">
                <item.icon className="size-5" />
              </span>
              <div>
                <h2 className="text-sm font-extrabold text-foreground">{item.title}</h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.text}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
