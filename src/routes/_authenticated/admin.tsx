import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, Outlet, useNavigate } from "@tanstack/react-router";
import { ExternalLink, LogOut, PackageCheck, ShieldAlert } from "lucide-react";

import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { getAdminAccess } from "@/lib/admin-shipments.functions";
import { pageHead } from "@/lib/metadata";

export const Route = createFileRoute("/_authenticated/admin")({
  beforeLoad: async () => {
    const { isAdmin } = await getAdminAccess();
    return { isAdmin };
  },
  head: () => {
    const head = pageHead("Admin", "Skynessdelivery staff area for creating and reviewing shipments.");
    return { meta: [...head.meta, { name: "robots", content: "noindex, nofollow" }] };
  },
  component: AdminLayout,
});

function AdminLayout() {
  const { isAdmin, userEmail } = Route.useRouteContext();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  }

  return (
    <div className="min-h-screen bg-secondary/40">
      <header className="bg-ink text-ink-foreground">
        <div className="site-container flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex size-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <PackageCheck className="size-5" strokeWidth={2.2} />
            </span>
            <span className="leading-none">
              <span className="block text-[17px] font-extrabold tracking-[-0.04em]">skynessdelivery</span>
              <span className="mt-1 block text-[8px] font-bold tracking-[0.25em] text-primary">ADMIN</span>
            </span>
          </div>
          {isAdmin && (
            <nav className="flex items-center gap-1" aria-label="Admin navigation">
              <Link
                to="/admin"
                activeOptions={{ exact: true }}
                className="rounded-lg px-3 py-2 text-[13px] font-bold text-ink-foreground/70 hover:text-ink-foreground"
                activeProps={{ className: "bg-ink-foreground/10 text-ink-foreground" }}
              >
                Shipments
              </Link>
              <Link
                to="/admin/new"
                className="rounded-lg px-3 py-2 text-[13px] font-bold text-ink-foreground/70 hover:text-ink-foreground"
                activeProps={{ className: "bg-ink-foreground/10 text-ink-foreground" }}
              >
                Create shipment
              </Link>
            </nav>
          )}
          <div className="flex items-center gap-4">
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="hidden items-center gap-1.5 text-xs font-bold text-ink-foreground/70 hover:text-ink-foreground sm:inline-flex"
            >
              Visitor site <ExternalLink className="size-3.5" />
            </a>
            <span className="hidden max-w-48 truncate text-xs text-ink-foreground/60 md:block">{userEmail}</span>
            <Button variant="secondary" size="sm" className="font-bold" onClick={() => void signOut()}>
              <LogOut /> Sign out
            </Button>
          </div>
        </div>
      </header>

      {isAdmin ? (
        <div className="site-container py-10 lg:py-14">
          <Outlet />
        </div>
      ) : (
        <div className="site-container flex min-h-[60vh] items-center justify-center py-16">
          <div className="max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-card">
            <ShieldAlert className="mx-auto size-10 text-primary" />
            <h1 className="mt-4 text-xl font-extrabold text-foreground">This account is not an admin</h1>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Only the Skynessdelivery admin can create and view shipments. Sign out and sign in with the admin
              account.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
