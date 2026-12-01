"use client";

import Link from "next/link";
import { FormEvent, Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { FadeIn, LoadingBlock } from "@/components/motion/Motion";
import { ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";

const DEMO = {
  email: "user@propertystock.com",
  password: "User@123",
};

function LoginForm() {
  const { login } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/dashboard";

  const [email, setEmail] = useState(DEMO.email);
  const [password, setPassword] = useState(DEMO.password);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await login(email, password);
      router.push(next);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to sign in");
    } finally {
      setLoading(false);
    }
  }

  return (
    <FadeIn className="surface-panel overflow-hidden">
      <div className="border-b border-line bg-gradient-to-br from-forest to-mint px-6 py-7 text-cream sm:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-cream/75">
          Investor access
        </p>
        <h1 className="mt-2 font-heading text-3xl font-semibold">Sign in</h1>
        <p className="mt-2 text-sm text-cream/80">
          Demo account is prefilled so you can test the full user journey.
        </p>
      </div>

      <div className="px-6 py-7 sm:px-8">
        <div className="mb-6 rounded-xl border border-mint/25 bg-mint/5 px-4 py-3 text-sm text-ink/75">
          <p className="font-medium text-forest">Demo investor</p>
          <p className="mt-1">
            {DEMO.email} · {DEMO.password}
          </p>
          <p className="mt-1 text-xs text-ink/55">
            Includes active investments, a self-listed property, and payment history.
          </p>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <label className="block">
            <span className="label">Email</span>
            <input
              type="email"
              className="input-field"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </label>
          <label className="block">
            <span className="label">Password</span>
            <input
              type="password"
              className="input-field"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              autoComplete="current-password"
            />
          </label>

          {error && (
            <p className="rounded-xl border border-copper/40 bg-copper/10 px-3 py-2 text-sm">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full disabled:opacity-60"
          >
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <p className="mt-6 text-sm text-ink/65">
          New to PropertyStock?{" "}
          <Link
            href="/register"
            className="font-medium text-forest hover:text-mint"
          >
            Create an account
          </Link>
        </p>
      </div>
    </FadeIn>
  );
}

export default function LoginPage() {
  return (
    <div className="mx-auto flex min-h-[75vh] max-w-lg flex-col justify-center px-4 py-12 sm:px-6">
      <Suspense fallback={<LoadingBlock label="Loading sign in…" />}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
