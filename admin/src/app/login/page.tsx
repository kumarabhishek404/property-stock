"use client";

import { FormEvent, Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { FadeIn, LoadingBlock } from "@/components/motion/Motion";
import { ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";

function LoginForm() {
  const { login, user, loading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/";

  const [email, setEmail] = useState("admin@propertystock.com");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user?.role === "admin") {
      router.replace(next.startsWith("/") ? next : "/");
    }
  }, [loading, user, router, next]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      router.replace(next.startsWith("/") ? next : "/");
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : "Unable to sign in. Check your credentials.";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center px-4 py-10">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(135deg, rgba(20,92,84,0.12), transparent 40%), linear-gradient(225deg, rgba(196,132,74,0.12), transparent 35%)",
        }}
      />

      <FadeIn className="relative w-full max-w-md overflow-hidden rounded-3xl border border-line bg-cream/90 shadow-[0_30px_80px_-40px_rgba(11,46,43,0.45)] backdrop-blur">
        <div className="border-b border-line bg-ink px-8 py-7 text-cream">
          <p className="font-display text-3xl font-bold tracking-tight">
            PropertyStock
          </p>
          <p className="mt-2 text-sm text-cream/60">
            Admin access for inventory &amp; users
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 px-8 py-8">
          <div>
            <h1 className="font-display text-2xl font-semibold text-ink">
              Sign in
            </h1>
            <p className="mt-1 text-sm text-ink/55">
              Use an admin account to continue.
            </p>
          </div>

          {error ? (
            <div className="rounded-xl border border-copper/35 bg-copper/10 px-3 py-2.5 text-sm text-ink">
              {error}
            </div>
          ) : null}

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-ink/70">
              Email
            </span>
            <input
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="field"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-ink/70">
              Password
            </span>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="field"
              placeholder="Admin@123"
            />
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-forest py-3 text-sm font-semibold text-cream transition hover:bg-ink disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Signing in…" : "Enter admin panel"}
          </button>

          <p className="text-center text-xs text-ink/45">
            Seed admin: admin@propertystock.com
          </p>
        </form>
      </FadeIn>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-cream">
          <LoadingBlock label="Loading admin sign in…" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
