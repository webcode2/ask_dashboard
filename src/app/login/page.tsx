"use client";

import { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Mail } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";

import { Logo } from "@/components/ui/logo";

export default function LoginPage() {
  const router = useRouter();
  const { loginWithEmail, loginWithGoogle } = useAuth();

  function handleEmailLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    loginWithEmail(String(formData.get("email") ?? ""));
    router.push("/dashboard");
  }

  function handleGoogleLogin() {
    loginWithGoogle();
    router.push("/dashboard");
  }

  return (
    <main className="grid min-h-screen place-items-center bg-background px-4 py-10">
      <section className="w-full max-w-md rounded-lg border border-border bg-surface p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <Logo className="size-12" width={48} height={48} />
          <div>
            <h1 className="text-2xl font-semibold text-primary">Admin Login</h1>
            <p className="text-sm text-text-secondary">
              Firebase auth scaffolding with mock session flow.
            </p>
          </div>
        </div>

        <form className="mt-7 space-y-4" onSubmit={handleEmailLogin}>
          <label className="block">
            <span className="text-sm font-medium text-text-primary">Email</span>
            <input
              name="email"
              type="email"
              defaultValue="admin@ask.local"
              className="mt-2 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-text-primary outline-none transition focus:border-accent"
            />
          </label>

          <label className="block">
            <span className="text-sm font-medium text-text-primary">Password</span>
            <input
              name="password"
              type="password"
              defaultValue="password"
              className="mt-2 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-text-primary outline-none transition focus:border-accent"
            />
          </label>

          <button
            type="submit"
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-background transition-colors hover:bg-text-primary"
          >
            <Mail className="size-4" aria-hidden="true" />
            Sign in with email
          </button>
        </form>

        <button
          type="button"
          onClick={handleGoogleLogin}
          className="mt-3 h-11 w-full rounded-lg border border-border bg-background px-4 text-sm font-semibold text-primary transition-colors hover:bg-accent/20"
        >
          Continue with Google
        </button>
      </section>
    </main>
  );
}
