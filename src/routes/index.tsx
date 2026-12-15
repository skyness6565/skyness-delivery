import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Box,
  CheckCircle2,
  ClipboardList,
  Eye,
  Globe2,
  PackageCheck,
  Route as RouteIcon,
  Send,
  ShieldCheck,
} from "lucide-react";

import { pageHead } from "@/lib/metadata";
import { services } from "@/lib/site";
import { QuickTrack } from "@/components/quick-track";
import { ServiceCard } from "@/components/service-card";
import { CtaBand } from "@/components/cta-band";

export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Global Freight & Shipment Tracking",
      "Ship by land, air, sea and cargo with Skynessdelivery. Track shipments, explore freight services and prepare a shipping quote.",
    ),
  component: Index,
});

function Index() {
  return (
    <>
      <section className="relative overflow-hidden">
        <div className="site-container grid items-center gap-12 py-12 lg:grid-cols-[0.94fr_1.06fr] lg:py-20">
          <div className="relative z-10 animate-enter">
            <p className="eyebrow">Global logistics, made clear</p>
            <h1 className="display-type mt-6 text-[4.4rem] leading-[0.84] text-foreground sm:text-[5.8rem] lg:text-[6.4rem] xl:text-[7rem]">
              Freight that moves.
              <span className="mt-2 block text-primary">Tracking that keeps up.</span>
            </h1>
            <p className="mt-7 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
              From one package to a full container, Skynessdelivery coordinates your cargo by land, air and sea—and keeps every milestone in view.
            </p>
            <div className="mt-8 max-w-xl">
              <QuickTrack />
            </div>
            <p className="mt-5 text-sm text-muted-foreground">
              Planning a delivery?{" "}
              <Link to="/quote" className="font-extrabold text-foreground underline decoration-primary/60 underline-offset-4 hover:text-primary">
                Request a shipping quote <ArrowRight className="mb-0.5 inline size-4" />
              </Link>
            </p>
          </div>

          <div className="relative animate-enter lg:pl-2">
            <div className="relative min-h-[390px] overflow-hidden rounded-2xl bg-ink sm:min-h-[520px] lg:min-h-[640px]">
              <img
                src="/images/global-freight-hero.jpg"
                alt="Container ship, cargo plane and trucks moving freight through an international terminal"
                className="absolute inset-0 size-full object-cover"
                fetchPriority="high"
              />
              <div className="image-overlay absolute inset-0" />
              <div className="absolute right-5 top-5 rounded-full border border-ink-foreground/25 bg-ink/55 px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.16em] text-ink-foreground backdrop-blur-md">
                Land · Air · Ocean
              </div>
              <div className="absolute inset-x-5 bottom-5 rounded-xl border border-ink-foreground/15 bg-ink/75 p-5 text-ink-foreground backdrop-blur-md sm:inset-x-7 sm:bottom-7 sm:p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-primary">One connected journey</p>
                    <p className="mt-2 text-lg font-extrabold sm:text-xl">From pickup to proof of delivery.</p>
                  </div>
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <RouteIcon className="size-5" />
                  </span>
                </div>
              </div>
            </div>
            <div className="absolute -bottom-5 -left-4 hidden items-center gap-3 rounded-xl border border-border bg-card p-4 shadow-tracker sm:flex lg:-left-8">
              <span className="flex size-10 items-center justify-center rounded-lg bg-primary-soft text-primary">
                <PackageCheck className="size-5" />
              </span>
              <div>
                <p className="text-xs font-extrabold text-foreground">Milestone tracking</p>
                <p className="mt-0.5 text-[10px] text-muted-foreground">Know where your cargo stands</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-secondary/60">
        <div className="site-container grid divide-y divide-border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {[
            { icon: Globe2, title: "Multimodal freight", text: "Road, air, ocean and packaged cargo in one place." },
            { icon: Eye, title: "Clear visibility", text: "Follow meaningful updates, not logistics guesswork." },
            { icon: ShieldCheck, title: "Coordinated handling", text: "Every leg planned around your cargo and destination." },
          ].map((item) => (
            <div key={item.title} className="flex items-start gap-4 py-7 sm:px-6 first:pl-0 last:pr-0 lg:px-10">
              <item.icon className="mt-0.5 size-5 shrink-0 text-primary" />
              <div>
                <h2 className="text-sm font-extrabold text-foreground">{item.title}</h2>
                <p className="mt-1.5 text-xs leading-5 text-muted-foreground">{item.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="py-20 lg:py-28">
        <div className="site-container">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="eyebrow">Ways to move</p>
              <h2 className="display-type mt-4 text-5xl leading-[0.95] text-foreground sm:text-6xl">
                The right route for every load.
              </h2>
            </div>
            <Link to="/services" className="inline-flex items-center gap-2 text-sm font-extrabold text-foreground hover:text-primary">
              View all services <ArrowRight className="size-4 text-primary" />
            </Link>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {services.map((service) => (
              <ServiceCard key={service.key} service={service} />
            ))}
          </div>
        </div>
      </section>

      <section className="bg-secondary/55 py-20 lg:py-28">
        <div className="site-container grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div className="relative">
            <div className="aspect-[4/3] overflow-hidden rounded-2xl">
              <img
                src="/images/package-handling.jpg"
                alt="Cardboard packages carefully arranged on a warehouse conveyor"
                className="size-full object-cover"
                loading="lazy"
              />
            </div>
            <div className="absolute -bottom-6 right-4 max-w-[240px] rounded-xl bg-primary p-5 text-primary-foreground shadow-tracker sm:right-8">
              <Box className="size-6" />
              <p className="display-type mt-4 text-2xl leading-none">Small parcels. Big cargo. Handled with purpose.</p>
            </div>
          </div>
          <div className="pt-6 lg:pt-0">
            <p className="eyebrow">Cargo & package handling</p>
            <h2 className="display-type mt-5 text-5xl leading-[0.94] text-foreground sm:text-6xl">
              Every box has a destination. We keep it on course.
            </h2>
            <p className="mt-6 text-base leading-7 text-muted-foreground">
              Whether it’s a single carton or a consolidated shipment, we coordinate handling and transport around the shape, urgency and destination of your goods.
            </p>
            <ul className="mt-7 grid gap-4">
              {["Individual packages and multi-carton shipments", "Consolidation across collection points", "Tracking updates from receipt to delivery"].map((item) => (
                <li key={item} className="flex items-center gap-3 text-sm font-bold text-foreground">
                  <CheckCircle2 className="size-5 shrink-0 text-primary" /> {item}
                </li>
              ))}
            </ul>
            <Link to="/services" className="mt-8 inline-flex items-center gap-2 text-sm font-extrabold text-primary hover:text-foreground">
              Explore cargo services <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="py-20 lg:py-28">
        <div className="site-container">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow justify-center">A simpler shipment</p>
            <h2 className="display-type mt-4 text-5xl leading-none text-foreground sm:text-6xl">From booking to delivery in three clear steps.</h2>
          </div>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {[
              { icon: ClipboardList, step: "01", title: "Tell us about the load", text: "Share the route, cargo details and the service that fits your shipment." },
              { icon: Send, step: "02", title: "We coordinate the journey", text: "Your freight moves through the planned transport and handling milestones." },
              { icon: PackageCheck, step: "03", title: "Follow it to delivery", text: "Use your tracking number to see its latest location and shipment history." },
            ].map((item) => (
              <article key={item.step} className="relative border-t-2 border-border pt-7">
                <span className="absolute right-0 top-5 font-display text-5xl font-bold text-secondary">{item.step}</span>
                <item.icon className="size-6 text-primary" />
                <h3 className="mt-5 text-lg font-extrabold text-foreground">{item.title}</h3>
                <p className="mt-3 max-w-sm text-sm leading-6 text-muted-foreground">{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
