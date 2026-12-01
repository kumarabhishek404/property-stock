"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { LoadingBlock, Reveal, Stagger, StaggerItem } from "@/components/motion/Motion";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { formatINR, formatPercent, titleCase } from "@/lib/format";
import type { Investment, PortfolioSummary } from "@/lib/types";

const FALLBACK =
  "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80";

export default function DashboardPage() {
  const { user } = useAuth();
  const [portfolio, setPortfolio] = useState<PortfolioSummary | null>(null);
  const [requests, setRequests] = useState<
    Array<{ id: string; title: string; status: string; city: string }>
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sellAmounts, setSellAmounts] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [data, mine] = await Promise.all([
        api<PortfolioSummary>("/investments/portfolio"),
        api<Array<{ id: string; title: string; status: string; city: string }>>(
          "/listing-requests/mine",
        ),
      ]);
      setPortfolio(data);
      setRequests(mine);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to load portfolio",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function onSell(e: FormEvent, investment: Investment) {
    e.preventDefault();
    const amount = Number(sellAmounts[investment.id] || 0);
    if (!amount || amount <= 0) {
      setMessage("Enter a valid sell amount");
      return;
    }
    setBusyId(investment.id);
    setMessage(null);
    try {
      await api(`/investments/${investment.id}/sell`, {
        method: "POST",
        body: { amount },
      });
      setMessage("Holding updated after sell");
      setSellAmounts((prev) => ({ ...prev, [investment.id]: "" }));
      await load();
    } catch (err) {
      setMessage(err instanceof ApiError ? err.message : "Sell failed");
    } finally {
      setBusyId(null);
    }
  }

  if (loading) {
    return <LoadingBlock label="Loading portfolio…" />;
  }

  if (error) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12">
        <p className="rounded-xl border border-copper/40 bg-copper/10 px-4 py-3 text-sm">
          {error}
        </p>
      </div>
    );
  }

  const holdings =
    portfolio?.investments.filter((i) => i.status === "active") || [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-mint">
            Welcome back
          </p>
          <h1 className="mt-2 font-heading text-3xl font-semibold text-ink sm:text-4xl">
            {user?.name?.split(" ")[0] || "Investor"}’s portfolio
          </h1>
          <p className="mt-2 text-sm text-ink/65">
            Track holdings, expected return, listings, and partial exits.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/dashboard/my-listings"
            className="rounded-xl border border-line bg-white/70 px-4 py-2.5 text-sm font-medium text-ink transition hover:border-forest hover:text-forest"
          >
            My requests
          </Link>
          <Link href="/properties" className="btn-primary">
            Find a property
          </Link>
        </div>
      </div>

      <Stagger className="mt-8 grid gap-4 sm:grid-cols-3">
        <StaggerItem>
          <Summary
            label="Active holdings"
            value={String(portfolio?.holdingsCount ?? 0)}
            tone="ink"
          />
        </StaggerItem>
        <StaggerItem>
          <Summary
            label="Total invested"
            value={formatINR(portfolio?.totalInvested ?? 0)}
            tone="forest"
          />
        </StaggerItem>
        <StaggerItem>
          <Summary
            label="Expected annual return"
            value={formatINR(portfolio?.expectedAnnualReturn ?? 0)}
            tone="copper"
          />
        </StaggerItem>
      </Stagger>

      {message && (
        <p className="mt-6 rounded-xl border border-line bg-sand/70 px-4 py-3 text-sm text-ink">
          {message}
        </p>
      )}

      <section className="mt-12">
        <div className="flex items-end justify-between gap-3">
          <h2 className="font-heading text-2xl font-semibold text-ink">
            Active holdings
          </h2>
          <p className="text-sm text-ink/50">{holdings.length} open</p>
        </div>

        {holdings.length === 0 ? (
          <div className="surface-panel mt-5 px-5 py-8 text-sm text-ink/60">
            No active holdings yet.{" "}
            <Link href="/properties" className="font-medium text-forest">
              Browse listed properties
            </Link>{" "}
            to invest.
          </div>
        ) : (
          <Stagger className="mt-5 space-y-4">
            {holdings.map((investment) => {
              const image = investment.property?.images?.[0] || FALLBACK;
              return (
                <StaggerItem key={investment.id}>
                <article
                  className="surface-panel grid gap-4 overflow-hidden p-4 transition hover:border-mint/35 sm:grid-cols-[140px_1.2fr_1fr] sm:items-center sm:p-5"
                >
                  <div className="relative hidden aspect-[4/3] overflow-hidden rounded-xl bg-sand sm:block">
                    <Image
                      src={image}
                      alt={investment.property?.title || "Property"}
                      fill
                      className="object-cover"
                      sizes="140px"
                    />
                  </div>
                  <div>
                    <Link
                      href={`/properties/${investment.propertyId}`}
                      className="font-heading text-lg font-semibold text-ink hover:text-forest"
                    >
                      {investment.property?.title || "Property"}
                    </Link>
                    <p className="mt-1 text-sm text-ink/55">
                      {investment.property
                        ? `${investment.property.city}, ${investment.property.state}`
                        : titleCase(investment.status)}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
                      <span>
                        Invested{" "}
                        <strong className="font-semibold">
                          {formatINR(investment.amount)}
                        </strong>
                      </span>
                      <span>
                        Ownership{" "}
                        <strong className="font-semibold text-mint">
                          {formatPercent(investment.ownershipPercent, 4)}
                        </strong>
                      </span>
                    </div>
                  </div>

                  <form
                    onSubmit={(e) => onSell(e, investment)}
                    className="flex flex-col gap-2 sm:items-end"
                  >
                    <label className="w-full sm:max-w-xs">
                      <span className="label">Sell amount (INR)</span>
                      <input
                        type="number"
                        min={1}
                        step={1000}
                        className="input-field"
                        value={sellAmounts[investment.id] || ""}
                        onChange={(e) =>
                          setSellAmounts((prev) => ({
                            ...prev,
                            [investment.id]: e.target.value,
                          }))
                        }
                        placeholder="Partial or full"
                        required
                      />
                    </label>
                    <button
                      type="submit"
                      disabled={busyId === investment.id}
                      className="rounded-xl border border-copper px-4 py-2 text-sm font-semibold text-copper transition hover:bg-copper hover:text-cream disabled:opacity-60"
                    >
                      {busyId === investment.id ? "Selling…" : "Sell holding"}
                    </button>
                  </form>
                </article>
                </StaggerItem>
              );
            })}
          </Stagger>
        )}
      </section>

      <section className="mt-12">
        <div className="flex items-end justify-between gap-3">
          <h2 className="font-heading text-2xl font-semibold text-ink">
            Listing requests
          </h2>
          <Link
            href="/dashboard/list-property"
            className="text-sm font-semibold text-forest hover:text-mint"
          >
            Request listing →
          </Link>
        </div>
        {requests.length === 0 ? (
          <p className="mt-4 text-sm text-ink/60">
            No listing requests yet. Only admins can publish properties — submit
            a request for review.
          </p>
        ) : (
          <Stagger className="mt-5 grid gap-4 sm:grid-cols-2">
            {requests.slice(0, 4).map((request) => (
              <StaggerItem key={request.id}>
                <Link
                  href="/dashboard/my-listings"
                  className="surface-panel block h-full p-5 transition hover:border-mint/35"
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-mint">
                    {titleCase(request.status)}
                  </p>
                  <h3 className="mt-2 font-heading text-lg font-semibold text-ink">
                    {request.title}
                  </h3>
                  <p className="mt-1 text-sm text-ink/55">{request.city}</p>
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </section>
    </div>
  );
}

function Summary({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: "ink" | "forest" | "copper";
}) {
  const toneClass =
    tone === "forest"
      ? "text-forest"
      : tone === "copper"
        ? "text-copper"
        : "text-ink";
  return (
    <div className="surface-panel p-5">
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink/45">
        {label}
      </p>
      <p className={`mt-2 font-heading text-2xl font-semibold ${toneClass}`}>
        {value}
      </p>
    </div>
  );
}
