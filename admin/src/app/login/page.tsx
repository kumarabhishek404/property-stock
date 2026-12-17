"use client";

import { FormEvent, Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { LoadingBlock } from "@/components/motion/Motion";
import { ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";

function LoginForm() {
  const { login, user, loading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/";

  const [email, setEmail] = useState("admin@propertystock.com");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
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
      void remember;
      router.replace(next.startsWith("/") ? next : "/");
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Unable to sign in. Check your credentials.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-bg px-4 py-10">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(6,74,40,0.14),transparent_42%),radial-gradient(circle_at_85%_10%,rgba(231,185,52,0.18),transparent_36%),radial-gradient(circle_at_50%_100%,rgba(11,53,36,0.08),transparent_40%)]" />

      <div className="relative w-full max-w-md overflow-hidden rounded-lg border border-line bg-white shadow-[0_30px_80px_-40px_rgba(11,53,36,0.5)] animate-fade-up">
        <div className="border-b border-line bg-[linear-gradient(145deg,#0b3524_0%,#064a28_70%)] px-8 py-8 text-white">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-md bg-white/10 text-xs font-extrabold ring-1 ring-white/15">
              JWB
            </span>
            <div>
              <p className="text-xl font-extrabold tracking-tight">Admin Portal</p>
              <p className="text-xs font-medium text-white/60">Jameen Wale Bhaiya</p>
            </div>
          </div>
          <p className="font-hindi mt-5 text-[0.95rem] font-medium leading-relaxed text-gold">
            खरीदिए, बेचिए और रेंट पर लीजिए-दीजिए विश्वास के साथ।
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 px-8 py-8">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-ink">
              Secure login
            </h1>
            <p className="mt-1.5 text-sm font-medium text-muted">
              Invite-only access for JWB operations team.
            </p>
          </div>

          {error ? (
            <div className="rounded-md border border-danger/25 bg-danger/5 px-3 py-2.5 text-sm font-medium text-danger">
              {error}
            </div>
          ) : null}

          <label className="block">
            <span className="mb-1.5 block text-xs font-extrabold uppercase tracking-[0.08em] text-muted">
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
            <span className="mb-1.5 block text-xs font-extrabold uppercase tracking-[0.08em] text-muted">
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

          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center gap-2 font-medium text-muted">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
              />
              Remember me
            </label>
            <span className="text-xs font-semibold text-muted/70">OTP / 2FA soon</span>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary w-full !py-3.5 disabled:opacity-60"
          >
            {submitting ? "Signing in…" : "Enter command centre"}
          </button>

          <p className="text-center text-xs font-medium text-muted">
            Seed admin: admin@propertystock.com
          </p>
        </form>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-bg">
          <LoadingBlock label="Loading admin sign in…" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
