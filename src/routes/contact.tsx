import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, FileText, Mail, PackageSearch } from "lucide-react";

import { pageHead } from "@/lib/metadata";
import { PageHero } from "@/components/page-hero";

export const Route = createFileRoute("/contact")({
  head: () =>
    pageHead(
      "Contact & Shipment Support",
      "Find the right Skynessdelivery contact route for shipment tracking, new freight quotes and general enquiries.",
    ),
  component: ContactPage,
});

export function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Let’s get your shipment moving."
        description="Choose the quickest route for your question: track an existing shipment, prepare a new quote or send us a general enquiry."
      />
      <section className="py-16 lg:py-24">
        <div className="site-container grid gap-6 md:grid-cols-3">
          <article className="rounded-2xl border border-border bg-card p-7 shadow-card">
            <span className="flex size-12 items-center justify-center rounded-xl bg-primary-soft text-primary">
              <PackageSearch className="size-6" />
            </span>
            <h2 className="display-type mt-6 text-3xl text-foreground">Existing shipment</h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">Use your tracking number to see the latest shipment status and full milestone history.</p>
            <ButtonLink to="/track">Track shipment</ButtonLink>
          </article>
          <article className="rounded-2xl border border-border bg-card p-7 shadow-card">
            <span className="flex size-12 items-center justify-center rounded-xl bg-primary-soft text-primary">
              <FileText className="size-6" />
            </span>
            <h2 className="display-type mt-6 text-3xl text-foreground">New freight quote</h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">Prepare your collection, destination and cargo details for our quote team.</p>
            <ButtonLink to="/quote">Prepare a quote</ButtonLink>
          </article>
          <article className="rounded-2xl border border-border bg-card p-7 shadow-card">
            <span className="flex size-12 items-center justify-center rounded-xl bg-primary-soft text-primary">
              <Mail className="size-6" />
            </span>
            <h2 className="display-type mt-6 text-3xl text-foreground">Company & support</h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">For shipment support and questions about our freight and package services, email us for a faster response.</p>
            <a href="mailto:skynessdelivery@gmail.com" className="mt-6 inline-flex items-center gap-2 text-sm font-extrabold text-foreground hover:text-primary">
              Email our team <ArrowUpRight className="size-4 text-primary" />
            </a>
            <p className="mt-2 break-all text-xs text-muted-foreground">skynessdelivery@gmail.com</p>
          </article>
        </div>
      </section>
    </>
  );
}

function ButtonLink({ to, children }: { to: "/track" | "/quote"; children: string }) {
  return (
    <Link to={to} className="mt-6 inline-flex items-center gap-2 text-sm font-extrabold text-foreground hover:text-primary">
      {children} <ArrowUpRight className="size-4 text-primary" />
    </Link>
  );
}
