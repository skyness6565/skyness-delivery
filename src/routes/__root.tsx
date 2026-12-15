import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { supabase } from "@/integrations/supabase/client";

function NotFoundComponent() {
  return (
    <div className="flex min-h-[65vh] items-center justify-center px-4 py-20">
      <div className="max-w-md text-center">
        <p className="eyebrow justify-center">Wrong turn</p>
        <h1 className="display-type mt-4 text-8xl text-foreground">404</h1>
        <h2 className="mt-2 text-xl font-semibold text-foreground">This route doesn’t exist</h2>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          The page may have moved. Head home or track your shipment from here.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className="inline-flex h-11 items-center justify-center rounded-lg bg-primary px-5 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
          <Link
            to="/track"
            className="inline-flex h-11 items-center justify-center rounded-lg border border-input bg-card px-5 text-sm font-bold text-foreground transition-colors hover:bg-accent"
          >
            Track a shipment
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-[65vh] items-center justify-center px-4 py-20">
      <div className="max-w-md text-center">
        <h1 className="display-type text-5xl text-foreground">This page didn’t load</h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Something interrupted the journey. Try refreshing or return home.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex h-11 items-center justify-center rounded-lg bg-primary px-5 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex h-11 items-center justify-center rounded-lg border border-input bg-card px-5 text-sm font-bold text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Skynessdelivery | Global Freight & Shipment Tracking" },
      {
        name: "description",
        content: "Ship cargo by land, air and sea with Skynessdelivery and follow every tracking milestone.",
      },
      { name: "author", content: "Skynessdelivery" },
      { property: "og:title", content: "Skynessdelivery | Global Freight & Shipment Tracking" },
      {
        property: "og:description",
        content: "Ship cargo by land, air and sea with Skynessdelivery and follow every tracking milestone.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&family=Manrope:wght@400;500;600;700;800&display=swap",
      },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  // The admin area and its sign-in pages are kept apart from the visitor site's header and footer.
  const adminArea =
    pathname === "/admin" || pathname.startsWith("/admin/") || pathname === "/auth" || pathname === "/reset-password";

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      void router.invalidate();
      if (event !== "SIGNED_OUT") void queryClient.invalidateQueries();
    });
    return () => data.subscription.unsubscribe();
  }, [router, queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen">
        {!adminArea && <SiteHeader />}
        <main>
          <Outlet />
        </main>
        {!adminArea && <SiteFooter />}
      </div>
    </QueryClientProvider>
  );
}
