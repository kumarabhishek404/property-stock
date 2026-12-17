"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getAdminAnalytics } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { formatCurrency, formatDate, formatNumber, titleCase } from "@/lib/format";
import type { AdminAnalytics, PropertyStatus } from "@/lib/types";
import { DonutChart, HorizontalBars, TrendChart } from "@/components/charts";
import { NavIcon, type NavIconName } from "@/components/NavIcon";
import { StatusBadge } from "@/components/StatusBadge";
import { ErrorState, LoadingState } from "@/components/ui";

const RANGES = [
  { days: 30, label: "30D" },
  { days: 90, label: "90D" },
  { days: 180, label: "6M" },
  { days: 365, label: "1Y" },
] as const;

function KpiCard({
  label,
  value,
  hint,
  icon,
  href,
  accent = "green",
}: {
  label: string;
  value: string;
  hint?: string;
  icon: NavIconName;
  href: string;
  accent?: "green" | "gold" | "blue" | "warn";
}) {
  const accents = {
    green: "from-primary/12 to-transparent text-primary",
    gold: "from-gold/25 to-transparent text-[#8a6a10]",
    blue: "from-[#2879c7]/12 to-transparent text-[#2879c7]",
    warn: "from-warning/20 to-transparent text-[#b06d12]",
  };

  return (
    <Link
      href={href}
      className="group relative overflow-hidden rounded-xl border border-line bg-white p-4 shadow-[0_10px_28px_-22px_rgba(11,53,36,0.45)] transition duration-200 hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-[0_18px_40px_-24px_rgba(11,53,36,0.5)]"
    >
      <div
        className={`pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b ${accents[accent]} opacity-70`}
      />
      <div className="relative flex items-start justify-between gap-3">
        <div
          className={`inline-flex h-10 w-10 items-center justify-center rounded-lg bg-white shadow-sm ring-1 ring-line/80 ${accents[accent].split(" ").slice(-1)}`}
        >
          <NavIcon name={icon} className="h-4 w-4" />
        </div>
        <span className="rounded-md bg-sand px-2 py-1 text-[10px] font-extrabold uppercase tracking-wide text-muted opacity-0 transition group-hover:opacity-100">
          View
        </span>
      </div>
      <p className="relative mt-4 text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted">
        {label}
      </p>
      <p className="relative mt-1 text-[1.45rem] font-extrabold tracking-tight text-ink tabular-nums">
        {value}
      </p>
      {hint ? (
        <p className="relative mt-1.5 text-xs font-medium leading-snug text-muted">
          {hint}
        </p>
      ) : null}
    </Link>
  );
}

function Panel({
  title,
  subtitle,
  action,
  children,
  className = "",
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`overflow-hidden rounded-xl border border-line bg-white shadow-[0_12px_32px_-24px_rgba(11,53,36,0.4)] ${className}`}
    >
      <div className="flex items-start justify-between gap-3 border-b border-line/80 px-5 py-4">
        <div>
          <h2 className="font-display text-[0.98rem] font-extrabold tracking-tight text-ink">
            {title}
          </h2>
          {subtitle ? (
            <p className="mt-0.5 text-xs font-medium text-muted">{subtitle}</p>
          ) : null}
        </div>
        {action}
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

export default function AnalyticsPage() {
  const { token } = useAuth();
  const [range, setRange] = useState(90);
  const [data, setData] = useState<AdminAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    getAdminAnalytics(token, range)
      .then((payload) => {
        if (!cancelled) setData(payload);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load analytics");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [token, range]);

  if (loading && !data) return <LoadingState label="Building analytics…" />;
  if (error && !data) return <ErrorState message={error} />;
  if (!data) return <ErrorState message="No analytics data" />;

  const { summary, charts, tables } = data;
  const liveShare =
    summary.totalProperties > 0
      ? Math.round((summary.activeListings / summary.totalProperties) * 100)
      : 0;

  return (
    <div className="space-y-7">
      <section className="overflow-hidden rounded-2xl border border-primary/10 bg-[linear-gradient(135deg,#0b3524_0%,#064a28_48%,#0a5c32_100%)] p-5 text-[#f7f8f2] shadow-[0_24px_50px_-28px_rgba(6,74,40,0.55)] sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-gold/20 px-2 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-gold">
                Live analytics
              </span>
              <span className="text-xs font-medium text-white/55">
                Updated {formatDate(data.generatedAt)}
              </span>
            </div>
            <h1 className="mt-3 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
              Business intelligence
            </h1>
            <p className="mt-2 text-sm font-medium leading-relaxed text-white/70">
              Inventory, CRM and listing performance for the last {range} days —
              computed from live Mongo collections.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-md bg-white/10 px-2.5 py-1 text-xs font-bold">
                {liveShare}% inventory live
              </span>
              <span className="rounded-md bg-white/10 px-2.5 py-1 text-xs font-bold">
                {summary.leadConversionRate}% lead conversion
              </span>
              <span className="rounded-md bg-white/10 px-2.5 py-1 text-xs font-bold">
                {formatNumber(summary.listingsInRange)} new listings
              </span>
            </div>
          </div>

          <div className="flex flex-col items-stretch gap-3 sm:items-end">
            <div className="inline-flex rounded-lg border border-white/15 bg-black/15 p-1 backdrop-blur">
              {RANGES.map((item) => (
                <button
                  key={item.days}
                  type="button"
                  onClick={() => setRange(item.days)}
                  className={`min-w-[3.25rem] rounded-md px-3 py-2 text-xs font-extrabold transition ${
                    range === item.days
                      ? "bg-gold text-secondary shadow-sm"
                      : "text-white/70 hover:bg-white/10 hover:text-[#f7f8f2]"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <Link
                href="/"
                className="inline-flex min-h-10 items-center justify-center rounded-md border border-white/20 bg-white/10 px-4 text-sm font-bold text-[#f7f8f2] transition hover:bg-white/15"
              >
                Overview
              </Link>
              <Link
                href="/properties"
                className="inline-flex min-h-10 items-center justify-center rounded-md bg-gold px-4 text-sm font-bold text-secondary transition hover:brightness-105"
              >
                Properties
              </Link>
            </div>
          </div>
        </div>
      </section>

      {error ? <ErrorState message={error} /> : null}

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Properties"
          value={formatNumber(summary.totalProperties)}
          hint={`${formatNumber(summary.listingsInRange)} added in range`}
          icon="properties"
          href="/properties"
          accent="green"
        />
        <KpiCard
          label="Inventory value"
          value={formatCurrency(summary.inventoryValue)}
          hint={`${formatCurrency(summary.inventoryAddedInRange)} added in range`}
          icon="sell"
          href="/properties"
          accent="gold"
        />
        <KpiCard
          label="Open leads"
          value={formatNumber(summary.openLeads)}
          hint={`${formatNumber(summary.leadsInRange)} new · ${summary.leadConversionRate}% converted`}
          icon="leads"
          href="/leads"
          accent="blue"
        />
        <KpiCard
          label="Open contacts"
          value={formatNumber(summary.openContacts)}
          hint={`${formatNumber(summary.newEnquiriesToday)} enquiries today`}
          icon="contacts"
          href="/contacts"
          accent="green"
        />
        <KpiCard
          label="Active listings"
          value={formatNumber(summary.activeListings)}
          hint={`${formatNumber(summary.featuredCount)} featured`}
          icon="featured"
          href="/properties?status=listed"
        />
        <KpiCard
          label="Draft / review"
          value={formatNumber(summary.draftProperties)}
          hint={`${formatNumber(summary.pendingListingRequests)} listing requests`}
          icon="approvals"
          href="/properties?status=draft"
          accent="warn"
        />
        <KpiCard
          label="Users"
          value={formatNumber(summary.totalUsers)}
          hint={`${formatNumber(summary.usersInRange)} joined in range`}
          icon="users"
          href="/users"
        />
        <KpiCard
          label="Sold"
          value={formatNumber(summary.soldProperties)}
          hint="Closed inventory"
          icon="reports"
          href="/properties?status=sold"
          accent="gold"
        />
      </section>

      <section className="grid gap-4 xl:grid-cols-5">
        <Panel
          className="xl:col-span-3"
          title="Listings & leads over time"
          subtitle="Monthly volume across the selected window"
        >
          <TrendChart
            data={charts.listingsByMonth}
            primaryKey="listings"
            secondaryKey="leads"
            primaryLabel="New listings"
            secondaryLabel="New leads"
            height={280}
          />
        </Panel>
        <Panel
          className="xl:col-span-2"
          title="Property status"
          subtitle="Live inventory mix"
        >
          <DonutChart data={charts.propertiesByStatus} />
        </Panel>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <Panel title="Asset type" subtitle="Count by property class">
          <DonutChart data={charts.propertiesByType} size={150} />
        </Panel>
        <Panel title="Listing intent" subtitle="Buy · Sell · Rent">
          <DonutChart data={charts.propertiesByListingType} size={150} />
        </Panel>
        <Panel title="Users by role" subtitle="Account composition">
          <DonutChart data={charts.usersByRole} size={150} />
        </Panel>
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <Panel
          title="Top cities"
          subtitle="Inventory concentration by value"
          action={
            <Link href="/properties" className="text-xs font-bold text-primary">
              All properties
            </Link>
          }
        >
          <HorizontalBars
            data={charts.cities}
            valueKey="value"
            formatValue={(value) => formatCurrency(value)}
          />
        </Panel>
        <Panel title="Lead pipeline" subtitle="Status funnel">
          <HorizontalBars data={charts.leadsByStatus} />
        </Panel>
      </section>

      <section className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
        <Panel title="Enquiry types" subtitle="What leads ask for">
          <HorizontalBars data={charts.leadsByEnquiryType} />
        </Panel>
        <Panel title="Contact categories" subtitle="Inbound form mix">
          <HorizontalBars data={charts.contactsByCategory} />
        </Panel>
        <Panel title="Listing requests" subtitle="Approval queue status">
          <HorizontalBars data={charts.listingRequestsByStatus} />
        </Panel>
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <Panel
          title="Highest value properties"
          subtitle="Top listings by price"
          action={
            <Link href="/properties" className="text-xs font-bold text-primary">
              View all
            </Link>
          }
        >
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="text-[10px] uppercase tracking-[0.12em] text-muted">
                  <th className="pb-3 pr-3 font-extrabold">Property</th>
                  <th className="pb-3 pr-3 font-extrabold">City</th>
                  <th className="pb-3 pr-3 font-extrabold">Status</th>
                  <th className="pb-3 font-extrabold">Value</th>
                </tr>
              </thead>
              <tbody>
                {tables.topProperties.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-muted">
                      No properties yet
                    </td>
                  </tr>
                ) : (
                  tables.topProperties.map((p) => (
                    <tr key={p.id} className="border-t border-line/70">
                      <td className="py-3.5 pr-3">
                        <Link
                          href={`/properties/${p.id}/edit`}
                          className="font-semibold text-ink hover:text-primary"
                        >
                          {p.title}
                        </Link>
                        <p className="mt-0.5 text-xs text-muted">
                          {titleCase(p.type)} · {titleCase(p.listingType)}
                        </p>
                      </td>
                      <td className="py-3.5 pr-3 text-muted">{p.city}</td>
                      <td className="py-3.5 pr-3">
                        <StatusBadge status={p.status as PropertyStatus} />
                      </td>
                      <td className="py-3.5 font-extrabold tabular-nums text-ink">
                        {formatCurrency(p.totalValue)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel
          title="Pending listing requests"
          subtitle="Waiting on admin approval"
          action={
            <Link href="/listing-requests" className="text-xs font-bold text-primary">
              Review queue
            </Link>
          }
        >
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="text-[10px] uppercase tracking-[0.12em] text-muted">
                  <th className="pb-3 pr-3 font-extrabold">Request</th>
                  <th className="pb-3 pr-3 font-extrabold">City</th>
                  <th className="pb-3 font-extrabold">Date</th>
                </tr>
              </thead>
              <tbody>
                {tables.pendingRequests.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="py-8 text-center text-muted">
                      Queue is clear
                    </td>
                  </tr>
                ) : (
                  tables.pendingRequests.map((r) => (
                    <tr key={r.id} className="border-t border-line/70">
                      <td className="py-3.5 pr-3 font-semibold">{r.title}</td>
                      <td className="py-3.5 pr-3 text-muted">{r.city}</td>
                      <td className="py-3.5 text-muted">{formatDate(r.createdAt)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Panel>
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <Panel
          title="Recent leads"
          subtitle="Latest CRM entries"
          action={
            <Link href="/leads" className="text-xs font-bold text-primary">
              Open CRM
            </Link>
          }
        >
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="text-[10px] uppercase tracking-[0.12em] text-muted">
                  <th className="pb-3 pr-3 font-extrabold">Lead</th>
                  <th className="pb-3 pr-3 font-extrabold">Type</th>
                  <th className="pb-3 pr-3 font-extrabold">Status</th>
                  <th className="pb-3 font-extrabold">Date</th>
                </tr>
              </thead>
              <tbody>
                {tables.recentLeads.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-muted">
                      No leads yet
                    </td>
                  </tr>
                ) : (
                  tables.recentLeads.map((l) => (
                    <tr key={l.id} className="border-t border-line/70">
                      <td className="py-3.5 pr-3">
                        <p className="font-semibold">{l.name}</p>
                        <p className="text-xs text-muted">{l.phone}</p>
                      </td>
                      <td className="py-3.5 pr-3 text-muted">
                        {titleCase(l.enquiryType)}
                      </td>
                      <td className="py-3.5 pr-3">
                        <span className="badge bg-primary/10 text-primary">
                          {titleCase(l.status)}
                        </span>
                      </td>
                      <td className="py-3.5 text-muted">{formatDate(l.createdAt)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel
          title="Recent contacts"
          subtitle="Website enquiries"
          action={
            <Link href="/contacts" className="text-xs font-bold text-primary">
              Contacts
            </Link>
          }
        >
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="text-[10px] uppercase tracking-[0.12em] text-muted">
                  <th className="pb-3 pr-3 font-extrabold">Contact</th>
                  <th className="pb-3 pr-3 font-extrabold">Category</th>
                  <th className="pb-3 pr-3 font-extrabold">Status</th>
                  <th className="pb-3 font-extrabold">Date</th>
                </tr>
              </thead>
              <tbody>
                {tables.recentContacts.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-muted">
                      No contacts yet
                    </td>
                  </tr>
                ) : (
                  tables.recentContacts.map((c) => (
                    <tr key={c.id} className="border-t border-line/70">
                      <td className="py-3.5 pr-3">
                        <p className="font-semibold">{c.name}</p>
                        <p className="text-xs text-muted">{c.mobile}</p>
                      </td>
                      <td className="py-3.5 pr-3 text-muted">
                        {titleCase(c.category)}
                      </td>
                      <td className="py-3.5 pr-3">
                        <span className="badge bg-sand text-muted">
                          {titleCase(c.status)}
                        </span>
                      </td>
                      <td className="py-3.5 text-muted">{formatDate(c.createdAt)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Panel>
      </section>
    </div>
  );
}
