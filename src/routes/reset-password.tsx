import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { pageHead } from "@/lib/metadata";

export const Route = createFileRoute("/reset-password")({
  head: () => {
    const head = pageHead("Set a New Password", "Choose a new password for the Skynessdelivery admin area.");
    return { meta: [...head.meta, { name: "robots", content: "noindex, nofollow" }] };
  },
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [ready, setReady] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Read the link type before the session client consumes the URL hash.
    const fromRecoveryLink = window.location.hash.includes("type=recovery");
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setReady(true);
    });
    void supabase.auth.getSession().then(({ data: current }) => {
      setReady((value) => value ?? (fromRecoveryLink && Boolean(current.session)));
    });
    return () => data.subscription.unsubscribe();
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (password.length < 8) {
      setError("Use a password of at least 8 characters.");
      return;
    }
    setLoading(true);
    setError("");
    const { error: failure } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (failure) {
      setError(failure.message);
      return;
    }
    await navigate({ to: "/admin", replace: true });
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-ink px-4 py-12">
      <div className="w-full max-w-md rounded-2xl bg-card p-7 shadow-card sm:p-9">
        <h1 className="text-2xl font-extrabold tracking-tight text-foreground">Set a new password</h1>
        {ready === false ? (
          <>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              This page only works from the reset link in your email. Request a new link from the sign-in page.
            </p>
            <Link to="/auth" className="mt-5 inline-block text-sm font-extrabold text-foreground hover:text-primary">
              Back to sign in
            </Link>
          </>
        ) : (
          <form onSubmit={submit} noValidate className="mt-6 grid gap-4">
            <div>
              <Label htmlFor="new-password">New password</Label>
              <Input
                id="new-password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="mt-2 h-12"
              />
            </div>
            {error && (
              <p role="alert" className="text-sm font-semibold text-destructive">
                {error}
              </p>
            )}
            <Button type="submit" size="xl" disabled={loading || ready !== true} className="font-bold">
              {loading && <LoaderCircle className="animate-spin" />}
              Save password
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
