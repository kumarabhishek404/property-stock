"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import {
  formatINR,
  formatPercent,
  ownershipPreview,
  toNumber,
} from "@/lib/format";
import type { Property } from "@/lib/types";

type Props = {
  property: Property;
};

export default function InvestPanel({ property }: Props) {
  const { user, token } = useAuth();
  const router = useRouter();
  const min = toNumber(property.minInvestment);
  const available = toNumber(property.availableValue);
  const [amount, setAmount] = useState(String(min || 10000));

  const ownership = useMemo(
    () => ownershipPreview(amount, property.totalValue),
    [amount, property.totalValue],
  );

  const canInvest = property.status === "listed" && available > 0;

  function onSignIn() {
    router.push(`/login?next=/properties/${property.id}`);
  }

  return (
    <div className="rounded-xl border border-line bg-cream p-5 shadow-[0_20px_50px_-40px_rgba(11,46,43,0.5)]">
      <h2 className="font-heading text-xl font-semibold text-ink">Invest</h2>
      <p className="mt-1 text-sm text-ink/60">
        Preview ownership for this plot. Online payments will be connected soon.
      </p>

      {!canInvest ? (
        <p className="mt-4 rounded-md border border-line bg-sand px-3 py-2 text-sm text-ink/70">
          This property is not currently open for new investment.
        </p>
      ) : (
        <div className="mt-5 space-y-4">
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

          <div className="rounded-lg border border-line bg-sand/60 p-3 text-sm text-ink/75">
            Online checkout is not enabled yet. Payment gateway setup is planned
            for a later release.
          </div>

          {!token || !user ? (
            <button
              type="button"
              onClick={onSignIn}
              className="w-full rounded-md bg-forest px-4 py-2.5 text-sm font-medium text-cream transition hover:bg-mint"
            >
              Sign in to save interest
            </button>
          ) : (
            <button
              type="button"
              disabled
              className="w-full rounded-md bg-forest/50 px-4 py-2.5 text-sm font-medium text-cream disabled:cursor-not-allowed"
            >
              Payments coming soon
            </button>
          )}

          <Link
            href="/dashboard"
            className="inline-flex text-sm font-medium text-forest transition hover:text-mint"
          >
            View portfolio →
          </Link>
        </div>
      )}
    </div>
  );
}
