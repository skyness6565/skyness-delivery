import { useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { ArrowUpRight, Menu, PackageCheck, X } from "lucide-react";

import { navigation } from "@/lib/site";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function Brand({ inverse = false }: { inverse?: boolean }) {
  return (
    <Link to="/" className="group inline-flex items-center gap-2.5" aria-label="Skynessdelivery home">
      <span className="flex size-10 items-center justify-center rounded-lg bg-primary text-primary-foreground transition-transform group-hover:-rotate-3">
        <PackageCheck className="size-5" strokeWidth={2.2} />
      </span>
      <span className={cn("leading-none", inverse ? "text-ink-foreground" : "text-foreground")}>
        <span className="block text-[17px] font-extrabold tracking-[-0.04em]">skynessdelivery</span>
        <span
          className={cn(
            "mt-1 block text-[8px] font-bold tracking-[0.25em]",
            inverse ? "text-ink-foreground/60" : "text-muted-foreground",
          )}
        >
          GLOBAL FREIGHT
        </span>
      </span>
    </Link>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  return (
    <header className="sticky top-0 z-50 border-b border-border/80 bg-background/95 backdrop-blur-md">
      <div className="site-container flex h-[76px] items-center justify-between gap-6">
        <Brand />
        <nav className="hidden items-center gap-7 lg:flex" aria-label="Main navigation">
          {navigation.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                "relative py-2 text-[13px] font-bold transition-colors hover:text-primary",
                pathname === item.to ? "text-primary" : "text-foreground",
              )}
            >
              {item.label}
              {pathname === item.to && (
                <span className="absolute inset-x-0 -bottom-[21px] h-0.5 bg-primary" />
              )}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-3 sm:flex">
          <Button asChild variant="ghost" className="hidden font-bold lg:inline-flex">
            <Link to="/quote">Get a quote</Link>
          </Button>
          <Button asChild size="lg" className="font-bold">
            <Link to="/track">
              Track shipment <ArrowUpRight />
            </Link>
          </Button>
        </div>
        <button
          type="button"
          className="flex size-10 items-center justify-center rounded-lg border border-border text-foreground sm:hidden"
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>
      {open && (
        <nav className="border-t border-border bg-background px-5 py-5 sm:hidden" aria-label="Mobile navigation">
          <div className="flex flex-col gap-1">
            {navigation.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className={cn(
                  "rounded-lg px-3 py-3 text-sm font-bold",
                  pathname === item.to ? "bg-primary-soft text-primary" : "text-foreground",
                )}
              >
                {item.label}
              </Link>
            ))}
            <Button asChild className="mt-3 font-bold">
              <Link to="/track" onClick={() => setOpen(false)}>
                Track shipment <ArrowUpRight />
              </Link>
            </Button>
            <Button asChild variant="outline" className="mt-2 font-bold">
              <Link to="/quote" onClick={() => setOpen(false)}>
                Get a quote
              </Link>
            </Button>
          </div>
        </nav>
      )}
    </header>
  );
}
