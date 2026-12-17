"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { getAdminDashboard } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { formatCurrency, formatDate, formatNumber, titleCase } from "@/lib/format";
import type { AdminDashboard, PropertyStatus } from "@/lib/types";
import { NavIcon, type NavIconName } from "@/components/NavIcon";
import { StatusBadge } from "@/components/StatusBadge";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/Motion";
import { ErrorState, LoadingState } from "@/components/ui";

type MetricTone = "default" | "primary" | "gold" | "warning" | "danger";

type MetricCard = {
  label: string;
  value: string;
  href: string;
  icon: NavIconName;
  tone?: MetricTone;
  hint?: string;
  attention?: boolean;
};

const TONE_STYLES: Record<
  MetricTone,
  { icon: string; value: string; ring: string }
> = {
  default: {
    icon: "bg-sand text-primary",
    value: "text-ink",
    ring: "hover:border-primary/25",
  },
  primary: {
    icon: "bg-primary/10 text-primary",
    value: "text-primary",
    ring: "hover:border-primary/35",
  },
  gold: {
    icon: "bg-gold/20 text-[#8a6a10]",
    value: "text-[#8a6a10]",
    ring: "hover:border-gold/40",
  },
  warning: {
    icon: "bg-warning/15 text-[#b06d12]",
    value: "text-[#b06d12]",
    ring: "hover:border-warning/35",
  },
  danger: {
    icon: "bg-danger/10 text-danger",
    value: "text-danger",
    ring: "hover:border-danger/30",
  },
};

function MetricTile({ card }: { card: MetricCard }) {
  const tone = TONE_STYLES[card.tone || "default"];
  return (
    <Link
      href={card.href}
      className={`card group relative overflow-hidden p-4 ${tone.ring} ${
        card.attention ? "border-warning/40 shadow-[0_16px_36px_-28px_rgba(180,109,18,0.55)]" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div
          className={`inline-flex h-10 w-10 items-center justify-center rounded-md ${tone.icon}`}
        >
          <NavIcon name={card.icon} className="h-4 w-4" />
        </div>
        {card.attention ? (
          <span className="badge bg-warning/15 text-[#b06d12]">Needs review</span>
        ) : null}
      </div>
      <p className="mt-4 text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted">
        {card.label}
      </p>
      <p className={`mt-1.5 text-[1.55rem] font-extrabold tracking-tight ${tone.value}`}>
        {card.value}
      </p>
      {card.hint ? (
        <p className="mt-1.5 text-xs font-medium text-muted">{card.hint}</p>
      ) : (
        <p className="mt-2 text-xs font-bold text-primary opacity-0 transition group-hover:opacity-100">
          Open →
        </p>
      )}
    </Link>
  );
}

function SectionLabel({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3">
      <div>
        <h2 className="font-display text-base font-extrabold tracking-tight text-ink">
          {title}
        </h2>
        {subtitle ? <p className="mt-0.5 text-xs text-muted">{subtitle}</p> : null}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { token, user } = useAuth();
  const [data, setData] = useState<AdminDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    getAdminDashboard(token)
      .then((d) => {
        if (!cancelled) setData(d);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load dashboard");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [token]);

  const todayLabel = useMemo(
    () =>
      new Intl.DateTimeFormat("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(new Date()),
    [],
  );

  if (loading) return <LoadingState label="Loading command centre…" />;
  if (error || !data) return <ErrorState message={error || "No data"} />;

  const { stats, pendingActions, activity } = data;
  const activeShare =
    stats.totalProperties > 0
      ? Math.round((stats.activeListings / stats.totalProperties) * 100)
      : 0;
  const urgentCount = pendingActions.filter((a) => a.severity === "high").length;

  const heroMetrics: MetricCard[] = [
    {
      label: "Total properties",
      value: formatNumber(stats.totalProperties),
      href: "/properties",
      icon: "properties",
      tone: "primary",
      hint: `${formatNumber(stats.listingsThisMonth)} listed this month`,
    },
    {
      label: "Active listings",
      value: formatNumber(stats.activeListings),
      href: "/properties?status=listed",
      icon: "featured",
      tone: "default",
      hint: `${activeShare}% of inventory live`,
    },
    {
      label: "Pending approvals",
      value: formatNumber(stats.pendingApprovals),
      href: "/listing-requests",
      icon: "approvals",
      tone: stats.pendingApprovals > 0 ? "warning" : "default",
      attention: stats.pendingApprovals > 0,
      hint:
        stats.pendingApprovals > 0
          ? "Awaiting admin review"
          : "Queue is clear",
    },
    {
      label: "Inventory value",
      value: formatCurrency(stats.inventoryValue),
      href: "/properties",
      icon: "sell",
      tone: "gold",
      hint: "Gross listed portfolio value",
    },
  ];

  const marketplaceMetrics: MetricCard[] = [
    {
      label: "Draft / review",
      value: formatNumber(stats.draftProperties),
      href: "/properties?status=draft",
      icon: "applications",
      tone: stats.draftProperties > 0 ? "warning" : "default",
    },
    {
      label: "Sold",
      value: formatNumber(stats.soldProperties),
      href: "/properties?status=sold",
      icon: "reports",
    },
    {
      label: "Listings this month",
      value: formatNumber(stats.listingsThisMonth),
      href: "/properties",
      icon: "analytics",
      tone: "primary",
    },
    {
      label: "Listing requests",
      value: formatNumber(stats.pendingListingRequests),
      href: "/listing-requests",
      icon: "approvals",
    },
  ];

  const crmMetrics: MetricCard[] = [
    {
      label: "Registered users",
      value: formatNumber(stats.totalUsers),
      href: "/users",
      icon: "users",
    },
    {
      label: "Enquiries today",
      value: formatNumber(stats.newEnquiriesToday),
      href: "/contacts",
      icon: "contacts",
      tone: stats.newEnquiriesToday > 0 ? "primary" : "default",
    },
    {
      label: "Open contacts",
      value: formatNumber(stats.openSupportTickets),
      href: "/contacts",
      icon: "support",
    },
    {
      label: "Open leads",
      value: formatNumber(stats.openLeads),
      href: "/leads",
      icon: "leads",
      tone: stats.openLeads > 0 ? "primary" : "default",
    },
    {
      label: "Associates",
      value: formatNumber(stats.activeAssociates),
      href: "/associates",
      icon: "associates",
    },
  ];

  const serviceMetrics: MetricCard[] = [
    {
      label: "PMS customers",
      value: formatNumber(stats.activePmsCustomers),
      href: "/pms",
      icon: "pms",
    },
    {
      label: "PSS subscriptions",
      value: formatNumber(stats.activePssSubscriptions),
      href: "/pss",
      icon: "pss",
    },
    {
      label: "Construction",
      value: formatNumber(stats.constructionRequests),
      href: "/construction",
      icon: "construction",
    },
    {
      label: "Legal enquiries",
      value: formatNumber(stats.legalEnquiries),
      href: "/legal",
      icon: "legal",
    },
    {
      label: "Monthly revenue",
      value: formatCurrency(stats.monthlyRevenue),
      href: "/payments",
      icon: "payments",
      tone: "gold",
    },
  ];

  const quickLinks = [
    { href: "/properties/new", label: "Add property", icon: "plus" as const },
    { href: "/leads", label: "Create lead", icon: "leads" as const },
    { href: "/listing-requests", label: "Review approvals", icon: "approvals" as const },
    { href: "/contacts", label: "Open contacts", icon: "contacts" as const },
  ];

  return (
    <div className="space-y-8">
      <Reveal>
        <section className="overflow-hidden rounded-xl border border-primary/15 bg-[linear-gradient(135deg,#0b3524_0%,#064a28_55%,#0a5c32_100%)] p-5 text-[#f7f8f2] shadow-[0_24px_60px_-36px_rgba(6,74,40,0.65)] sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-gold">
                JWB Command Centre
              </p>
              <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
                Namaste{user?.name ? `, ${user.name.split(" ")[0]}` : ""}
              </h1>
              <p className="mt-2 text-sm font-medium text-white/70">
                {todayLabel} · Live operations snapshot for Prayagraj inventory,
                CRM and services.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-md bg-white/10 px-2.5 py-1 text-xs font-bold text-[#f7f8f2]">
                  <span className="h-1.5 w-1.5 rounded-full bg-success" />
                  {formatNumber(stats.activeListings)} live
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-md bg-white/10 px-2.5 py-1 text-xs font-bold text-[#f7f8f2]">
                  {formatNumber(stats.openLeads)} open leads
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-bold ${
                    urgentCount > 0
                      ? "bg-warning/25 text-[#f6e7b0]"
                      : "bg-white/10 text-[#f7f8f2]"
                  }`}
                >
                  {urgentCount > 0
                    ? `${urgentCount} high-priority action${urgentCount > 1 ? "s" : ""}`
                    : "No urgent actions"}
                </span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/properties/new"
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md bg-gold px-4 py-2 text-sm font-bold text-secondary transition hover:brightness-105"
              >
                <NavIcon name="plus" className="h-4 w-4" />
                Add property
              </Link>
              <Link
                href="/leads"
                className="inline-flex min-h-10 items-center justify-center rounded-md border border-white/25 bg-white/10 px-4 py-2 text-sm font-bold text-[#f7f8f2] transition hover:bg-white/15"
              >
                Create lead
              </Link>
            </div>
          </div>
        </section>
      </Reveal>

      <section>
        <SectionLabel
          title="Portfolio pulse"
          subtitle="Core inventory health at a glance"
        />
        <Stagger className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {heroMetrics.map((card) => (
            <StaggerItem key={card.label}>
              <MetricTile card={card} />
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <section>
        <SectionLabel
          title="Marketplace pipeline"
          subtitle="Drafts, sales and listing inflow"
        />
        <Stagger className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {marketplaceMetrics.map((card) => (
            <StaggerItem key={card.label}>
              <MetricTile card={card} />
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-6">
          <div>
            <SectionLabel title="CRM & network" subtitle="People moving through JWB" />
            <Stagger className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
              {crmMetrics.map((card) => (
                <StaggerItem key={card.label}>
                  <MetricTile card={card} />
                </StaggerItem>
              ))}
            </Stagger>
          </div>
          <div>
            <SectionLabel
              title="Services & revenue"
              subtitle="Modules not yet instrumented may show zero"
            />
            <Stagger className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {serviceMetrics.map((card) => (
                <StaggerItem key={card.label}>
                  <MetricTile card={card} />
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </div>

        <div className="space-y-4">
          <Reveal delay={0.05}>
            <div className="card overflow-hidden">
              <div className="flex items-center justify-between gap-3 border-b border-line bg-sand/40 px-5 py-4">
                <div>
                  <h2 className="font-display text-base font-extrabold text-ink">
                    Pending action centre
                  </h2>
                  <p className="mt-0.5 text-xs text-muted">
                    Prioritised work for the operations team
                  </p>
                </div>
                <span className="badge bg-primary/10 text-primary">
                  {pendingActions.length}
                </span>
              </div>
              {pendingActions.length === 0 ? (
                <div className="px-5 py-8 text-center">
                  <div className="mx-auto mb-3 inline-flex h-11 w-11 items-center justify-center rounded-md bg-success/10 text-success">
                    <NavIcon name="approvals" className="h-5 w-5" />
                  </div>
                  <p className="text-sm font-semibold text-ink">All clear</p>
                  <p className="mt-1 text-xs text-muted">
                    Approvals and open CRM items will appear here.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-line/80">
                  {pendingActions.map((item, index) => (
                    <li key={item.id}>
                      <Link
                        href={item.href}
                        className="flex items-start gap-3 px-5 py-3.5 transition hover:bg-sand/50"
                      >
                        <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary/10 text-xs font-extrabold text-primary">
                          {index + 1}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-semibold text-ink">
                            {item.label}
                          </span>
                          <span className="mt-1 inline-flex items-center gap-2 text-xs font-bold text-primary">
                            Take action
                            <span aria-hidden>→</span>
                          </span>
                        </span>
                        <span
                          className={`badge shrink-0 ${
                            item.severity === "high"
                              ? "bg-danger/10 text-danger"
                              : item.severity === "medium"
                                ? "bg-warning/15 text-[#b06d12]"
                                : "bg-sand text-muted"
                          }`}
                        >
                          {item.severity}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="card overflow-hidden">
              <div className="border-b border-line bg-sand/40 px-5 py-4">
                <h2 className="font-display text-base font-extrabold text-ink">
                  Quick actions
                </h2>
                <p className="mt-0.5 text-xs text-muted">Jump into common workflows</p>
              </div>
              <div className="grid grid-cols-2 gap-2 p-3">
                {quickLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="flex flex-col items-start gap-2 rounded-md border border-line bg-white px-3 py-3 transition hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-sm"
                  >
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-primary/10 text-primary">
                      <NavIcon name={link.icon} className="h-4 w-4" />
                    </span>
                    <span className="text-xs font-bold text-ink">{link.label}</span>
                  </Link>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <Reveal className="card overflow-hidden lg:col-span-1">
          <div className="flex items-center justify-between border-b border-line bg-sand/40 px-5 py-4">
            <div>
              <h2 className="font-display text-base font-extrabold text-ink">
                Recent properties
              </h2>
              <p className="mt-0.5 text-xs text-muted">Latest inventory updates</p>
            </div>
            <Link href="/properties" className="text-xs font-bold text-primary">
              View all
            </Link>
          </div>
          <ul className="divide-y divide-line/80">
            {activity.recentProperties.length === 0 ? (
              <li className="px-5 py-6 text-sm text-muted">No properties yet</li>
            ) : (
              activity.recentProperties.slice(0, 5).map((p) => (
                <li key={p.id}>
                  <Link
                    href={`/properties/${p.id}/edit`}
                    className="flex items-start justify-between gap-3 px-5 py-3.5 transition hover:bg-sand/40"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-ink">
                        {p.title}
                      </span>
                      <span className="mt-0.5 block text-xs text-muted">
                        {p.city} · {formatDate(p.createdAt)}
                      </span>
                    </span>
                    <StatusBadge status={p.status as PropertyStatus} />
                  </Link>
                </li>
              ))
            )}
          </ul>
        </Reveal>

        <Reveal delay={0.05} className="card overflow-hidden lg:col-span-1">
          <div className="flex items-center justify-between border-b border-line bg-sand/40 px-5 py-4">
            <div>
              <h2 className="font-display text-base font-extrabold text-ink">
                New users
              </h2>
              <p className="mt-0.5 text-xs text-muted">Fresh registrations</p>
            </div>
            <Link href="/users" className="text-xs font-bold text-primary">
              View all
            </Link>
          </div>
          <ul className="divide-y divide-line/80">
            {activity.recentUsers.length === 0 ? (
              <li className="px-5 py-6 text-sm text-muted">No users yet</li>
            ) : (
              activity.recentUsers.slice(0, 5).map((u) => (
                <li
                  key={u.id}
                  className="flex items-center gap-3 px-5 py-3.5"
                >
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary text-xs font-extrabold text-[#f7f8f2]">
                    {u.name.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-ink">
                      {u.name}
                    </span>
                    <span className="block truncate text-xs text-muted">
                      {u.email || formatDate(u.createdAt)}
                    </span>
                  </span>
                  <span className="badge shrink-0 bg-sand text-muted">
                    {titleCase(u.role)}
                  </span>
                </li>
              ))
            )}
          </ul>
        </Reveal>

        <Reveal delay={0.1} className="card overflow-hidden lg:col-span-1">
          <div className="flex items-center justify-between border-b border-line bg-sand/40 px-5 py-4">
            <div>
              <h2 className="font-display text-base font-extrabold text-ink">
                Listing requests
              </h2>
              <p className="mt-0.5 text-xs text-muted">Awaiting approval</p>
            </div>
            <Link href="/listing-requests" className="text-xs font-bold text-primary">
              Review
            </Link>
          </div>
          <ul className="divide-y divide-line/80">
            {activity.pendingRequests.length === 0 ? (
              <li className="px-5 py-8 text-center">
                <p className="text-sm font-semibold text-ink">Queue empty</p>
                <p className="mt-1 text-xs text-muted">No pending listing requests</p>
              </li>
            ) : (
              activity.pendingRequests.slice(0, 5).map((r) => (
                <li key={r.id}>
                  <Link
                    href="/listing-requests"
                    className="flex items-start justify-between gap-3 px-5 py-3.5 transition hover:bg-sand/40"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-ink">
                        {r.title}
                      </span>
                      <span className="mt-0.5 block text-xs text-muted">
                        {r.city} · {formatDate(r.createdAt)}
                      </span>
                    </span>
                    <span className="table-action table-action-warning shrink-0">
                      Review
                    </span>
                  </Link>
                </li>
              ))
            )}
          </ul>
        </Reveal>
      </section>
    </div>
  );
}
