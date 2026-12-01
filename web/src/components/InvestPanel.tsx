"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import {
  formatINR,
  formatPercent,
  ownershipPreview,
  toNumber,
} from "@/lib/format";
import type { BuyPaymentResponse, Property } from "@/lib/types";

type Props = {
  property: Property;
};

export default function InvestPanel({ property }: Props) {
  const { user, token } = useAuth();
  const router = useRouter();
  const min = toNumber(property.minInvestment);
  const available = toNumber(property.availableValue);
  const [amount, setAmount] = useState(String(min || 10000));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<BuyPaymentResponse | null>(null);
  const [completing, setCompleting] = useState(false);
  const [done, setDone] = useState(false);

  const ownership = useMemo(
    () => ownershipPreview(amount, property.totalValue),
    [amount, property.totalValue],
  );

  const canInvest =
    property.status === "listed" && available > 0 && !done;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!token) {
      router.push(`/login?next=/properties/${property.id}`);
      return;
    }

    const value = toNumber(amount);
    if (value < min) {
      setError(`Minimum investment is ${formatINR(min)}`);
      return;
    }
    if (value > available) {
      setError(`Only ${formatINR(available)} is available`);
      return;
    }

    setLoading(true);
    try {
      const res = await api<BuyPaymentResponse>("/payments/buy", {
        method: "POST",
        body: {
          propertyId: property.id,
          amount: value,
          platform: "web",
        },
      });
      setOrder(res);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Unable to start payment",
      );
    } finally {
      setLoading(false);
    }
  }

  async function completeMock() {
    if (!order) return;
    setCompleting(true);
    setError(null);
    try {
      await api("/payments/mock-complete", {
        method: "POST",
        body: { orderId: order.orderId },
      });
      setDone(true);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Mock payment completion failed",
      );
    } finally {
      setCompleting(false);
    }
  }

  if (done) {
    return (
      <div className="rounded-xl border border-mint/30 bg-sand/60 p-5">
        <p className="font-heading text-lg font-semibold text-ink">
          Investment confirmed
        </p>
        <p className="mt-2 text-sm text-ink/70">
          Your fractional holding is now active. Track it from your portfolio.
        </p>
        <Link
          href="/dashboard"
          className="mt-4 inline-flex rounded-md bg-forest px-4 py-2 text-sm font-medium text-cream transition hover:bg-mint"
        >
          View portfolio
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-line bg-cream p-5 shadow-[0_20px_50px_-40px_rgba(11,46,43,0.5)]">
      <h2 className="font-heading text-xl font-semibold text-ink">Invest</h2>
      <p className="mt-1 text-sm text-ink/60">
        Enter an amount to preview ownership and continue to payment.
      </p>

      {!canInvest ? (
        <p className="mt-4 rounded-md border border-line bg-sand px-3 py-2 text-sm text-ink/70">
          This property is not currently open for new investment.
        </p>
      ) : (
        <form onSubmit={onSubmit} className="mt-5 space-y-4">
          <label className="block">
            <span className="text-xs font-medium uppercase tracking-wide text-ink/50">
              Amount (INR)
            </span>
            <input
              type="number"
              min={min}
              max={available}
              step={1000}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-line bg-cream px-3 py-2.5 text-ink outline-none transition focus:border-mint"
              required
            />
          </label>

          <div className="grid grid-cols-2 gap-3 rounded-lg bg-sand/70 p-3 text-sm">
            <div>
              <p className="text-ink/50">Ownership</p>
              <p className="mt-0.5 font-medium text-ink">
                {formatPercent(ownership, 4)}
              </p>
            </div>
            <div>
              <p className="text-ink/50">Available</p>
              <p className="mt-0.5 font-medium text-ink">
                {formatINR(available)}
              </p>
            </div>
          </div>

          {error && (
            <p className="rounded-md border border-copper/40 bg-copper/10 px-3 py-2 text-sm text-ink">
              {error}
            </p>
          )}

          {!order ? (
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-md bg-forest px-4 py-2.5 text-sm font-medium text-cream transition hover:bg-mint disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? "Creating order…"
                : user
                  ? `Invest ${formatINR(amount)}`
                  : "Sign in to invest"}
            </button>
          ) : order.mockMode ? (
            <div className="space-y-3">
              <p className="text-sm text-ink/70">
                Mock payments are enabled. Order{" "}
                <span className="font-medium text-ink">{order.orderId}</span>{" "}
                is ready.
              </p>
              <button
                type="button"
                onClick={completeMock}
                disabled={completing}
                className="w-full rounded-md bg-copper px-4 py-2.5 text-sm font-medium text-cream transition hover:opacity-90 disabled:opacity-60"
              >
                {completing ? "Completing…" : "Complete mock payment"}
              </button>
            </div>
          ) : (
            <div className="space-y-3 rounded-lg border border-line bg-sand/60 p-3 text-sm text-ink/75">
              <p>
                Cashfree session created. Use session ID{" "}
                <code className="break-all rounded bg-cream px-1.5 py-0.5 text-xs text-ink">
                  {order.paymentSessionId}
                </code>{" "}
                with Cashfree checkout, then return to verify the order.
              </p>
              <Link
                href={`/payments/return?order_id=${encodeURIComponent(order.orderId)}`}
                className="inline-flex rounded-md border border-forest px-3 py-2 text-sm font-medium text-forest transition hover:bg-forest hover:text-cream"
              >
                Continue to return page
              </Link>
            </div>
          )}
        </form>
      )}
    </div>
  );
}
