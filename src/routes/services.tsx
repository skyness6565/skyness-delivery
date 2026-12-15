import { createFileRoute } from "@tanstack/react-router";

import { pageHead } from "@/lib/metadata";
import { services } from "@/lib/site";
import { PageHero } from "@/components/page-hero";
import { ServiceCard } from "@/components/service-card";
import { CtaBand } from "@/components/cta-band";

export const Route = createFileRoute("/services")({
  head: () =>
    pageHead(
      "Land, Air, Ocean & Cargo Services",
      "Explore Skynessdelivery road freight, air freight, ocean freight and package handling for business and international shipments.",
    ),
  component: ServicesPage,
});

function ServicesPage() {
  return (
    <>
      <PageHero
        eyebrow="Freight services"
        title="However it needs to move, start here."
        description="Choose road, air, ocean or packaged cargo services. We help shape the journey around your shipment, route and delivery priorities."
      />
      <section className="py-16 lg:py-24">
        <div className="site-container grid gap-7 md:grid-cols-2">
          {services.map((service) => (
            <ServiceCard key={service.key} service={service} detailed />
          ))}
        </div>
      </section>
      <CtaBand />
    </>
  );
}
