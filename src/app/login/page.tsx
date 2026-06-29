"use client";

import { FormEvent, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, Mail } from "lucide-react";
import { Suspense } from "react";
import { useAuth } from "@/components/providers/auth-provider";
import { Logo } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { isAuthBypassEnabled, isFirebaseConfigured } from "@/lib/firebase";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/dashboard";
  const { loginWithEmail, loginWithGoogle, authError, isLoading } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleEmailLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      await loginWithEmail(email, password);
      router.push(nextPath);
    } catch (err) {
      setError((err as Error).message || "Sign in failed.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogleLogin() {
    setSubmitting(true);
    setError(null);

    try {
      await loginWithGoogle();
      router.push(nextPath);
    } catch (err) {
      setError((err as Error).message || "Google sign in failed.");
    } finally {
      setSubmitting(false);
    }
  }

  const displayError = error || authError;
  const bypassMode = isAuthBypassEnabled();
  const firebaseReady = bypassMode || isFirebaseConfigured();

  return (
    <main className="relative flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,color-mix(in_srgb,var(--accent)_18%,transparent),transparent_55%)] dark:bg-[radial-gradient(circle_at_top,color-mix(in_srgb,var(--accent)_12%,transparent),transparent_55%)]" />

      <div className="absolute right-4 top-4 z-10 sm:right-6 sm:top-6">
        <ThemeToggle variant="icon" />
      </div>

      <section className="relative z-10 w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8 dark:shadow-none dark:ring-1 dark:ring-border/80">
        <div className="flex flex-col items-center text-center">
          <div className="mb-6 flex size-32 items-center justify-center rounded-2xl border border-border bg-background p-5 shadow-sm dark:bg-surface dark:ring-1 dark:ring-accent/20">
            <Logo width={112} height={112} className="size-28" />
          </div>
          <h1 className="text-2xl font-semibold text-primary">Admin Login</h1>
          <p className="mt-2 max-w-sm text-sm leading-6 text-text-secondary">
            Sign in with email and password or continue with Google.
          </p>
        </div>

        {!firebaseReady && (
          <div className="mt-5 rounded-lg border border-accent/30 bg-accent/10 px-4 py-3 text-sm text-text-secondary dark:bg-accent/5">
            Configure Firebase env vars or enable `NEXT_PUBLIC_ADMIN_AUTH_BYPASS=true` for local development.
          </div>
        )}

        <form className="mt-7 space-y-4" onSubmit={handleEmailLogin}>
          <label className="block">
            <span className="text-sm font-medium text-text-primary">Email</span>
            <input
              name="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              className="mt-2 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-text-primary outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20"
            />
          </label>

          <label className="block">
            <span className="text-sm font-medium text-text-primary">Password</span>
            <input
              name="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required={!bypassMode}
              minLength={bypassMode ? undefined : 8}
              className="mt-2 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-text-primary outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20"
            />
          </label>

          {displayError && (
            <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
              {displayError}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || isLoading || !firebaseReady}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-background transition-colors hover:bg-primary/90 disabled:opacity-60"
          >
            {submitting ? <Loader2 className="size-4 animate-spin" /> : <Mail className="size-4" />}
            Sign in with email
          </button>
        </form>

        <div className="relative my-5">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-border" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-surface px-2 text-text-secondary">or</span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={submitting || isLoading || !firebaseReady}
          className="h-11 w-full rounded-lg border border-border bg-background px-4 text-sm font-semibold text-primary transition-colors hover:bg-accent/10 disabled:opacity-60 dark:hover:bg-accent/15"
        >
          Continue with Google
        </button>
      </section>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background">
          <Loader2 className="size-8 animate-spin text-accent" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
