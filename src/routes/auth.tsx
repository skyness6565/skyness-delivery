import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { LoaderCircle, PackageCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { pageHead } from "@/lib/metadata";

export const Route = createFileRoute("/auth")({
  head: () => {
    const head = pageHead("Admin Sign In", "Sign in to the Skynessdelivery admin area.");
    return { meta: [...head.meta, { name: "robots", content: "noindex, nofollow" }] };
  },
  component: AuthPage,
});

type Mode = "signin" | "signup" | "forgot";

const copy: Record<Mode, { title: string; button: string }> = {
  signin: { title: "Admin sign in", button: "Sign in" },
  signup: { title: "Create admin account", button: "Create account" },
  forgot: { title: "Reset your password", button: "Send reset link" },
};

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => {
      if (data.session) void navigate({ to: "/admin", replace: true });
    });
  }, [navigate]);

  function switchMode(next: Mode) {
    setMode(next);
    setError("");
    setNotice("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    const address = email.trim();
    if (!/^\S+@\S+\.\S+$/.test(address)) {
      setError("Enter a valid email address.");
      return;
    }
    if (mode !== "forgot" && password.length < 8) {
      setError("Use a password of at least 8 characters.");
      return;
    }

    setLoading(true);
    try {
      if (mode === "signin") {
        const { error: failure } = await supabase.auth.signInWithPassword({ email: address, password });
        if (failure) {
          setError(
            failure.message.toLowerCase().includes("confirm")
              ? "Confirm your email first using the link we sent you."
              : "That email and password don’t match.",
          );
          return;
        }
        await navigate({ to: "/admin", replace: true });
      } else if (mode === "signup") {
        const { data, error: failure } = await supabase.auth.signUp({
          email: address,
          password,
          options: { emailRedirectTo: `${window.location.origin}/auth` },
        });
        if (failure) {
          setError(failure.message);
          return;
        }
        if (data.session) {
          await navigate({ to: "/admin", replace: true });
        } else {
          setNotice("Check your email and open the confirmation link, then sign in here.");
          setMode("signin");
        }
      } else {
        const { error: failure } = await supabase.auth.resetPasswordForEmail(address, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (failure) {
          setError("We couldn’t send the reset link. Please try again.");
          return;
        }
        setNotice("If that email has an account, a reset link is on its way.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-ink px-4 py-12">
      <div className="w-full max-w-md rounded-2xl bg-card p-7 shadow-card sm:p-9">
        <div className="flex items-center gap-2.5">
          <span className="flex size-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <PackageCheck className="size-5" strokeWidth={2.2} />
          </span>
          <span className="leading-none">
            <span className="block text-[17px] font-extrabold tracking-[-0.04em] text-foreground">skynessdelivery</span>
            <span className="mt-1 block text-[8px] font-bold tracking-[0.25em] text-primary">ADMIN</span>
          </span>
        </div>
        <h1 className="mt-7 text-2xl font-extrabold tracking-tight text-foreground">{copy[mode].title}</h1>
        {mode === "signup" && (
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Use the admin email address. Accounts created with any other email have no admin access.
          </p>
        )}

        <form onSubmit={submit} noValidate className="mt-6 grid gap-4">
          <div>
            <Label htmlFor="auth-email">Email</Label>
            <Input
              id="auth-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-2 h-12"
            />
          </div>
          {mode !== "forgot" && (
            <div>
              <Label htmlFor="auth-password">Password</Label>
              <Input
                id="auth-password"
                type="password"
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="mt-2 h-12"
              />
            </div>
          )}
          {error && (
            <p role="alert" className="text-sm font-semibold text-destructive">
              {error}
            </p>
          )}
          {notice && (
            <p role="status" className="rounded-lg bg-primary-soft p-3 text-sm font-semibold text-foreground">
              {notice}
            </p>
          )}
          <Button type="submit" size="xl" disabled={loading} className="font-bold">
            {loading && <LoaderCircle className="animate-spin" />}
            {copy[mode].button}
          </Button>
        </form>

        <div className="mt-6 flex flex-wrap justify-between gap-3 text-sm font-bold">
          {mode === "signin" ? (
            <>
              <button type="button" className="text-foreground hover:text-primary" onClick={() => switchMode("signup")}>
                Create admin account
              </button>
              <button type="button" className="text-muted-foreground hover:text-primary" onClick={() => switchMode("forgot")}>
                Forgot password?
              </button>
            </>
          ) : (
            <button type="button" className="text-foreground hover:text-primary" onClick={() => switchMode("signin")}>
              Back to sign in
            </button>
          )}
        </div>
        <Link to="/" className="mt-6 block text-xs font-semibold text-muted-foreground hover:text-primary">
          ← Back to the Skynessdelivery website
        </Link>
      </div>
    </div>
  );
}
