import { createFileRoute } from "@tanstack/react-router";
import { Compass, Eye, Handshake, PackageCheck } from "lucide-react";

import { pageHead } from "@/lib/metadata";
import { PageHero } from "@/components/page-hero";
import { CtaBand } from "@/components/cta-band";

export const Route = createFileRoute("/about")({
  head: () =>
    pageHead(
      "About Our Freight Approach",
      "Meet Skynessdelivery and discover our clear, coordinated approach to land, air, ocean and package freight.",
    ),
  component: AboutPage,
});

function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About Skynessdelivery"
        title="Logistics should feel less complicated."
        description="We bring transport options and shipment visibility together, so businesses can move cargo with a clearer view of what happens next."
      />
      <section className="py-16 lg:py-24">
        <div className="site-container grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div className="overflow-hidden rounded-2xl">
            <img
              src="/images/package-handling.jpg"
              alt="Packages being handled inside a modern fulfilment warehouse"
              className="aspect-[4/3] size-full object-cover"
            />
          </div>
          <div>
            <p className="eyebrow">Our purpose</p>
            <h2 className="display-type mt-5 text-5xl leading-[0.95] text-foreground sm:text-6xl">A clearer line between here and there.</h2>
            <p className="mt-6 text-base leading-8 text-muted-foreground">
              Shipping can involve multiple carriers, handovers and modes of transport. Skynessdelivery is built around a simple idea: make that journey easier to understand and easier to follow.
            </p>
            <p className="mt-4 text-base leading-8 text-muted-foreground">
              From a first quote to the final tracking update, we focus on practical coordination, useful information and careful handling at every stage.
            </p>
          </div>
        </div>
      </section>
      <section className="bg-ink py-20 text-ink-foreground lg:py-24">
        <div className="site-container">
          <p className="eyebrow">How we work</p>
          <h2 className="display-type mt-4 max-w-2xl text-5xl leading-none sm:text-6xl">Four principles behind every shipment.</h2>
          <div className="mt-12 grid gap-px overflow-hidden rounded-2xl bg-ink-foreground/15 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Eye, title: "Visibility", text: "Useful tracking information that helps you understand where things stand." },
              { icon: Compass, title: "Practical routing", text: "A transport approach shaped around the cargo, route and delivery priorities." },
              { icon: Handshake, title: "Coordination", text: "Attention to the handovers that keep a multimodal shipment connected." },
              { icon: PackageCheck, title: "Careful handling", text: "Respect for every package, pallet and container entrusted to the journey." },
            ].map((item) => (
              <article key={item.title} className="bg-ink p-7">
                <item.icon className="size-6 text-primary" />
                <h3 className="mt-6 text-lg font-extrabold">{item.title}</h3>
                <p className="mt-3 text-sm leading-6 text-ink-foreground/60">{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
