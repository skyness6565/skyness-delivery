import { createFileRoute } from "@tanstack/react-router";
import { Check, MailOpen } from "lucide-react";

import { pageHead } from "@/lib/metadata";
import { PageHero } from "@/components/page-hero";
import { QuoteForm } from "@/components/quote-form";

export const Route = createFileRoute("/quote")({
  head: () =>
    pageHead(
      "Request a Shipping Quote",
      "Prepare a Skynessdelivery quote request for road, air, ocean or packaged cargo with your route and shipment details.",
    ),
  component: QuotePage,
});

function QuotePage() {
  return (
    <>
      <PageHero
        eyebrow="Shipping quote"
        title="Tell us what needs to move."
        description="Share your route, preferred transport and cargo details. We’ll turn them into a clear email request for our quote team."
      />
      <section className="py-16 lg:py-24">
        <div className="site-container grid items-start gap-10 lg:grid-cols-[1.4fr_0.6fr] lg:gap-16">
          <QuoteForm />
          <aside className="rounded-2xl bg-ink p-7 text-ink-foreground lg:sticky lg:top-28">
            <MailOpen className="size-7 text-primary" />
            <h2 className="display-type mt-5 text-3xl">What to include</h2>
            <p className="mt-3 text-sm leading-6 text-ink-foreground/65">A few practical details help make your quote request easier to assess.</p>
            <ul className="mt-6 grid gap-4">
              {["Collection and delivery locations", "Number and type of packages", "Approximate weight or dimensions", "Any special handling requirements"].map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm font-semibold">
                  <Check className="mt-0.5 size-4 shrink-0 text-primary" /> {item}
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </section>
    </>
  );
}
