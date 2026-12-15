import { ArrowUpRight, Package, Plane, Ship, Truck } from "lucide-react";
import { Link } from "@tanstack/react-router";

import type { Service, ServiceKey } from "@/lib/site";

const icons: Record<ServiceKey, typeof Truck> = {
  road: Truck,
  air: Plane,
  ocean: Ship,
  parcels: Package,
};

export function ServiceCard({ service, detailed = false }: { service: Service; detailed?: boolean }) {
  const Icon = icons[service.key];

  return (
    <article className="group overflow-hidden rounded-2xl border border-border bg-card shadow-card">
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={service.image}
          alt={service.alt}
          className="size-full object-cover transition-transform duration-700 group-hover:scale-[1.035]"
          loading="lazy"
        />
        <div className="absolute left-4 top-4 flex size-11 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg">
          <Icon className="size-5" />
        </div>
        <span className="absolute bottom-4 left-4 rounded-full bg-ink/85 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-ink-foreground backdrop-blur-sm">
          {service.shortTitle}
        </span>
      </div>
      <div className="p-6">
        <h3 className="display-type text-3xl text-foreground">{service.title}</h3>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">{service.description}</p>
        {detailed ? (
          <div className="mt-6 border-t border-border pt-5">
            <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-foreground">Best for</p>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{service.bestFor}</p>
            <ul className="mt-4 grid gap-2">
              {service.features.map((feature) => (
                <li key={feature} className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <span className="size-1.5 rounded-full bg-primary" /> {feature}
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <Link
            to="/services"
            className="mt-5 inline-flex items-center gap-1.5 text-sm font-extrabold text-foreground transition-colors hover:text-primary"
          >
            Explore service <ArrowUpRight className="size-4 text-primary" />
          </Link>
        )}
      </div>
    </article>
  );
}
