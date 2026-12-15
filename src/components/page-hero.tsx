import type { ReactNode } from "react";

export function PageHero({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden border-b border-border bg-secondary/55">
      <div className="technical-grid absolute inset-0 opacity-60" />
      <div className="site-container relative py-16 sm:py-20 lg:py-24">
        <div className="max-w-3xl animate-enter">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="display-type mt-5 text-6xl leading-[0.93] text-foreground sm:text-7xl lg:text-8xl">
            {title}
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
            {description}
          </p>
          {children && <div className="mt-8">{children}</div>}
        </div>
      </div>
    </section>
  );
}
