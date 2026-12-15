import { ArrowUpRight, Mail } from "lucide-react";
import { Link } from "@tanstack/react-router";

import { Brand } from "./site-header";
import { navigation } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="bg-ink text-ink-foreground">
      <div className="site-container grid gap-12 py-14 md:grid-cols-[1.4fr_0.7fr_0.9fr] lg:py-20">
        <div>
          <Brand inverse />
          <p className="mt-6 max-w-sm text-sm leading-7 text-ink-foreground/65">
            Freight by land, air and sea, with clear tracking from collection to final delivery.
          </p>
          <a
            href="mailto:skynessdelivery@gmail.com"
            className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-ink-foreground transition-colors hover:text-primary"
          >
            <Mail className="size-4 text-primary" /> skynessdelivery@gmail.com
          </a>
          <p className="mt-3 text-sm text-ink-foreground/65">Email us for a faster response.</p>
        </div>
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary">Explore</p>
          <nav className="mt-5 flex flex-col items-start gap-3" aria-label="Footer navigation">
            {navigation.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="text-sm text-ink-foreground/70 transition-colors hover:text-ink-foreground"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary">Ready to ship?</p>
          <p className="mt-5 text-sm leading-6 text-ink-foreground/65">
            Tell us what needs to move and where it needs to go.
          </p>
          <Link
            to="/quote"
            className="mt-5 inline-flex items-center gap-2 text-sm font-extrabold text-ink-foreground transition-colors hover:text-primary"
          >
            Request a shipping quote <ArrowUpRight className="size-4" />
          </Link>
        </div>
      </div>
      <div className="border-t border-ink-foreground/10">
        <div className="site-container flex flex-col gap-2 py-5 text-[11px] text-ink-foreground/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Skynessdelivery. All rights reserved.</p>
          <p>Land · Air · Ocean · Cargo</p>
        </div>
      </div>
    </footer>
  );
}
