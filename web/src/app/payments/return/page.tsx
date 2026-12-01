"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { LoadingBlock, Reveal } from "@/components/motion/Motion";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { formatINR, titleCase } from "@/lib/format";
import type { PaymentVerifyResponse } from "@/lib/types";

function PaymentReturnInner() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("order_id") || searchParams.get("orderId");
  const { token, loading: authLoading } = useAuth();
  const [result, setResult] = useState<PaymentVerifyResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;

    if (!token) {
      setLoading(false);
      setError("Sign in to verify this payment.");
      return;
    }

    if (!orderId) {
      setLoading(false);
      setError("Missing order_id in the return URL.");
      return;
    }

    let active = true;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await api<PaymentVerifyResponse>("/payments/verify", {
          method: "POST",
          body: { orderId },
        });
        if (active) setResult(data);
      } catch (err) {
        if (active) {
          setError(
            err instanceof ApiError ? err.message : "Payment verification failed",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [authLoading, token, orderId]);

  if (loading || authLoading) {
    return <LoadingBlock label="Verifying payment…" />;
  }

  return (
    <Reveal className="mx-auto max-w-xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="font-heading text-3xl font-semibold text-ink">
        Payment return
      </h1>

      {error ? (
        <div className="mt-6 space-y-4">
          <p className="rounded-md border border-copper/40 bg-copper/10 px-4 py-3 text-sm">
            {error}
          </p>
          {!token && (
            <Link
              href={`/login?next=${encodeURIComponent(`/payments/return?order_id=${orderId || ""}`)}`}
              className="inline-flex rounded-md bg-forest px-4 py-2.5 text-sm font-medium text-cream transition hover:bg-mint"
            >
              Sign in to continue
            </Link>
          )}
        </div>
      ) : result ? (
        <div className="mt-6 space-y-4">
          <p className="text-sm text-ink/65">
            Order <span className="font-medium text-ink">{result.orderId}</span>
          </p>
          <div className="rounded-xl border border-line bg-sand/50 p-5">
            <p className="text-xs uppercase tracking-wide text-ink/45">Status</p>
            <p className="mt-1 font-heading text-2xl font-semibold text-ink">
              {titleCase(result.status)}
            </p>
            <p className="mt-4 text-sm text-ink/70">
              Amount {formatINR(result.amount)}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/dashboard"
              className="rounded-md bg-forest px-4 py-2.5 text-sm font-medium text-cream transition hover:bg-mint"
            >
              Go to portfolio
            </Link>
            {result.propertyId && (
              <Link
                href={`/properties/${result.propertyId}`}
                className="rounded-md border border-line px-4 py-2.5 text-sm text-ink transition hover:border-forest hover:text-forest"
              >
                View property
              </Link>
            )}
          </div>
        </div>
      ) : null}
    </Reveal>
  );
}

export default function PaymentReturnPage() {
  return (
    <Suspense fallback={<LoadingBlock label="Loading payment details…" />}>
      <PaymentReturnInner />
    </Suspense>
  );
}
