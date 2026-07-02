"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, Mail, ShieldCheck } from "lucide-react";
import { Suspense } from "react";
import { useAuth } from "@/components/providers/auth-provider";
import { Logo } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { isAuthBypassEnabled, isFirebaseConfigured } from "@/lib/firebase";
import { firebaseAuthDomain } from "@/lib/firebase-config";
import { GoogleSignInButton } from "@/components/ui/google-sign-in-button";
import { bootstrapSuperadmin, fetchBootstrapStatus, type BootstrapStatus } from "@/lib/api/auth";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/dashboard";
  const { user, loginWithEmail, loginWithGoogle, authError, isInitializing } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [bootstrapStatus, setBootstrapStatus] = useState<BootstrapStatus | null>(null);
  const [bootstrapLoading, setBootstrapLoading] = useState(true);
  const [setupName, setSetupName] = useState("");
  const [setupEmail, setSetupEmail] = useState("");
  const [setupPassword, setSetupPassword] = useState("");
  const [bootstrapSecret, setBootstrapSecret] = useState("");

  const bypassMode = isAuthBypassEnabled();
  const firebaseReady = bypassMode || isFirebaseConfigured();
  const showSetup = !bypassMode && bootstrapStatus?.needsBootstrap === true;

  useEffect(() => {
    if (!isInitializing && user) {
      router.replace(nextPath);
    }
  }, [isInitializing, user, nextPath, router]);

  useEffect(() => {
    if (bypassMode || !firebaseReady) {
      setBootstrapLoading(false);
      return;
    }

    let cancelled = false;

    fetchBootstrapStatus()
      .then((status) => {
        if (!cancelled) setBootstrapStatus(status);
      })
      .catch(() => {
        if (!cancelled) {
          setBootstrapStatus({ configured: false, needsBootstrap: false });
        }
      })
      .finally(() => {
        if (!cancelled) setBootstrapLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [bypassMode, firebaseReady]);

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

  async function handleBootstrapSetup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      await bootstrapSuperadmin({
        bootstrapSecret: bootstrapSecret.trim(),
        email: setupEmail.trim(),
        name: setupName.trim(),
        password: setupPassword,
      });
      await loginWithEmail(setupEmail.trim(), setupPassword);
      router.push(nextPath);
    } catch (err) {
      setError((err as Error).message || "Setup failed.");
    } finally {
      setSubmitting(false);
    }
  }

  const displayError = error || authError;
  const formDisabled = submitting || !firebaseReady || bootstrapLoading;

  if (isInitializing || bootstrapLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="size-8 animate-spin text-accent" aria-label="Checking session" />
      </main>
    );
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center bg-bg-primary px-4 py-10">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,color-mix(in_srgb,var(--accent)_18%,transparent),transparent_55%)] dark:bg-[radial-gradient(circle_at_top,color-mix(in_srgb,var(--accent)_12%,transparent),transparent_55%)]" />

      <div className="absolute right-4 top-4 z-10 sm:right-6 sm:top-6">
        <ThemeToggle variant="icon" />
      </div>

      <section className="relative z-10 w-full max-w-md rounded-2xl border border-border bg-bg-secondary p-6 shadow-sm sm:p-8 dark:shadow-none dark:ring-1 dark:ring-border/80">
        <div className="flex flex-col items-center text-center">
          <div className="mb-6 flex size-32 items-center justify-center rounded-2xl border border-border bg-bg-secondary p-5 shadow-sm dark:ring-1 dark:ring-accent/20">
            <Logo width={112} height={112} className="size-28" />
          </div>
          <h1 className="font-serif text-2xl font-semibold text-primary">Ask Adonai Admin</h1>
          <p className="mt-2 max-w-sm text-sm leading-6 text-text-secondary">
            {bypassMode
              ? "Development mode — use any email to enter the dashboard."
              : showSetup
                ? "Create the first super admin account to finish setup."
                : "Sign in to manage users, prayers, quests, and broadcasts."}
          </p>
        </div>

        {bypassMode && (
          <div className="mt-5 rounded-lg border border-accent/30 bg-accent/10 px-4 py-3 text-sm text-text-secondary dark:bg-accent/5">
            Auth bypass is enabled for local development. Google sign-in is not used in this mode.
          </div>
        )}

        {!firebaseReady && (
          <div className="mt-5 rounded-lg border border-accent/30 bg-accent/10 px-4 py-3 text-sm text-text-secondary dark:bg-accent/5">
            Firebase is not configured. Add `NEXT_PUBLIC_FIREBASE_*` values to `.env.local`, or enable
            `NEXT_PUBLIC_ADMIN_AUTH_BYPASS=true` for local development.
          </div>
        )}

        {showSetup && !bootstrapStatus?.configured && (
          <div className="mt-5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-text-secondary">
            First-time setup is not available yet. Ask your deployer to set `ADMIN_BOOTSTRAP_SECRET` on
            the `adminApi` Cloud Function, then reload this page.
          </div>
        )}

        {showSetup && bootstrapStatus?.configured ? (
          <form className="mt-7 space-y-4" onSubmit={handleBootstrapSetup}>
            <label className="block">
              <span className="text-sm font-medium text-text-primary">Full name</span>
              <input
                name="setupName"
                type="text"
                value={setupName}
                onChange={(event) => setSetupName(event.target.value)}
                required
                disabled={formDisabled}
                className="mt-2 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-text-primary outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20 disabled:cursor-not-allowed disabled:opacity-60"
              />
            </label>

            <label className="block">
              <span className="text-sm font-medium text-text-primary">Email</span>
              <input
                name="setupEmail"
                type="email"
                value={setupEmail}
                onChange={(event) => setSetupEmail(event.target.value)}
                required
                disabled={formDisabled}
                className="mt-2 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-text-primary outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20 disabled:cursor-not-allowed disabled:opacity-60"
              />
            </label>

            <label className="block">
              <span className="text-sm font-medium text-text-primary">Password</span>
              <input
                name="setupPassword"
                type="password"
                value={setupPassword}
                onChange={(event) => setSetupPassword(event.target.value)}
                required
                minLength={8}
                disabled={formDisabled}
                className="mt-2 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-text-primary outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20 disabled:cursor-not-allowed disabled:opacity-60"
              />
            </label>

            <label className="block">
              <span className="text-sm font-medium text-text-primary">Bootstrap secret</span>
              <input
                name="bootstrapSecret"
                type="password"
                value={bootstrapSecret}
                onChange={(event) => setBootstrapSecret(event.target.value)}
                required
                disabled={formDisabled}
                placeholder="From ADMIN_BOOTSTRAP_SECRET on adminApi"
                className="mt-2 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-text-primary outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20 disabled:cursor-not-allowed disabled:opacity-60"
              />
            </label>

            {displayError && (
              <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
                {displayError}
              </div>
            )}

            <button
              type="submit"
              disabled={formDisabled}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-background transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <ShieldCheck className="size-4" />
              )}
              Create super admin
            </button>

            <p className="text-center text-xs leading-5 text-text-muted">
              This runs once while the staff directory is empty. After setup, use email or Google sign-in
              with the same email.
            </p>
          </form>
        ) : showSetup ? null : (
          <>
        <form className="mt-7 space-y-4" onSubmit={handleEmailLogin}>
          <label className="block">
            <span className="text-sm font-medium text-text-primary">Email</span>
            <input
              name="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              disabled={formDisabled}
              className="mt-2 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-text-primary outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20 disabled:cursor-not-allowed disabled:opacity-60"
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
              disabled={formDisabled}
              className="mt-2 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-text-primary outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20 disabled:cursor-not-allowed disabled:opacity-60"
            />
          </label>

          {displayError && (
            <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
              {displayError}
            </div>
          )}

          <button
            type="submit"
            disabled={formDisabled}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-background transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? <Loader2 className="size-4 animate-spin" /> : <Mail className="size-4" />}
            {bypassMode ? "Continue to dashboard" : "Sign in with email"}
          </button>
        </form>

        {!bypassMode && (
          <>
            <div className="relative my-5">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-surface px-2 text-text-secondary">or</span>
              </div>
            </div>

            <GoogleSignInButton
              loading={submitting}
              disabled={formDisabled}
              onClick={handleGoogleLogin}
            >
              Continue with Google
            </GoogleSignInButton>
            <p className="mt-3 text-center text-xs text-text-muted">
              Google will show sign-in for{" "}
              <span className="font-medium text-text-secondary">{firebaseAuthDomain}</span>
            </p>
          </>
        )}
          </>
        )}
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
