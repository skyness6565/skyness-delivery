import { ArrowRight, PackageSearch } from "lucide-react";
import { Link } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";

export function CtaBand() {
  return (
    <section className="bg-ink text-ink-foreground">
      <div className="technical-grid">
        <div className="site-container flex flex-col items-start justify-between gap-8 py-12 lg:flex-row lg:items-center lg:py-16">
          <div className="flex items-start gap-5">
            <span className="hidden size-12 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground sm:flex">
              <PackageSearch className="size-6" />
            </span>
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary">Your next delivery</p>
              <h2 className="display-type mt-2 max-w-2xl text-4xl leading-none sm:text-5xl">
                Move cargo with more clarity.
              </h2>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="xl" className="font-bold">
              <Link to="/track">
                Track a shipment <ArrowRight />
              </Link>
            </Button>
            <Button asChild size="xl" variant="lightOutline" className="font-bold">
              <Link to="/quote">Get a quote</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
