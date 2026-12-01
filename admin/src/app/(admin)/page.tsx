"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { getAdminProperties, getUsers } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { formatCurrency, formatNumber, titleCase } from "@/lib/format";
import type { Property, PropertyStatus, User } from "@/lib/types";
import { StatusBadge } from "@/components/StatusBadge";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/Motion";
import { ErrorState, LoadingState } from "@/components/ui";

const STATUS_ORDER: PropertyStatus[] = [
  "draft",
  "listed",
  "fully_funded",
  "sold",
  "archived",
];

export default function DashboardPage() {
  const { token } = useAuth();
  const [properties, setProperties] = useState<Property[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;

    Promise.all([getAdminProperties(token), getUsers(token)])
      .then(([props, allUsers]) => {
        if (cancelled) return;
        setProperties(props);
        setUsers(allUsers);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Failed to load dashboard");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  const stats = useMemo(() => {
    const byStatus = STATUS_ORDER.reduce(
      (acc, status) => {
        acc[status] = properties.filter((p) => p.status === status).length;
        return acc;
      },
      {} as Record<PropertyStatus, number>,
    );

    const inventoryValue = properties.reduce((sum, p) => {
      const value = Number(p.totalValue);
      return sum + (Number.isNaN(value) ? 0 : value);
    }, 0);

    return { byStatus, inventoryValue };
  }, [properties]);

  const recent = properties.slice(0, 5);

  if (loading) {
    return <LoadingState label="Loading dashboard…" />;
  }

  if (error) {
    return <ErrorState message={error} />;
  }

  return (
    <div className="space-y-8">
      <Reveal className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-ink/55">
            Platform inventory and account overview
          </p>
        </div>
        <Link
          href="/properties/new"
          className="rounded-xl bg-forest px-4 py-2.5 text-sm font-semibold text-cream transition hover:bg-ink"
        >
          Add property
        </Link>
      </Reveal>

      <Stagger className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StaggerItem>
          <StatCard
            label="Total properties"
            value={formatNumber(properties.length)}
            hint="Across all statuses"
          />
        </StaggerItem>
        <StaggerItem>
          <StatCard
            label="Inventory value"
            value={formatCurrency(stats.inventoryValue)}
            hint="Sum of totalValue"
          />
        </StaggerItem>
        <StaggerItem>
          <StatCard
            label="Listed now"
            value={formatNumber(stats.byStatus.listed)}
            hint="Live for investors"
          />
        </StaggerItem>
        <StaggerItem>
          <StatCard
            label="Users"
            value={formatNumber(users.length)}
            hint="Registered accounts"
          />
        </StaggerItem>
      </Stagger>

      <section>
        <Reveal>
          <h2 className="font-display text-xl font-semibold text-ink">
            Properties by status
          </h2>
        </Reveal>
        <Stagger className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {STATUS_ORDER.map((status) => (
            <StaggerItem key={status}>
              <div className="rounded-2xl border border-line bg-white/70 px-4 py-4 transition hover:border-mint/40 hover:shadow-[0_16px_36px_-28px_rgba(20,92,84,0.45)]">
                <StatusBadge status={status} />
                <p className="mt-3 font-display text-3xl font-bold text-ink">
                  {stats.byStatus[status]}
                </p>
                <p className="mt-1 text-xs text-ink/45">{titleCase(status)}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <Reveal>
        <section>
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="font-display text-xl font-semibold text-ink">
              Recent properties
            </h2>
            <Link
              href="/properties"
              className="text-sm font-medium text-forest hover:text-mint"
            >
              View all
            </Link>
          </div>
          <div className="overflow-hidden rounded-2xl border border-line bg-white/70">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-line bg-sand/60 text-xs uppercase tracking-wide text-ink/50">
                <tr>
                  <th className="px-4 py-3 font-medium">Title</th>
                  <th className="px-4 py-3 font-medium">City</th>
                  <th className="px-4 py-3 font-medium">Value</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {recent.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-ink/45">
                      No properties yet. Create the first listing.
                    </td>
                  </tr>
                ) : (
                  recent.map((property) => (
                    <tr
                      key={property.id}
                      className="border-b border-line/70 transition hover:bg-sand/40 last:border-0"
                    >
                      <td className="px-4 py-3 font-medium text-ink">
                        <Link
                          href={`/properties/${property.id}/edit`}
                          className="hover:text-mint"
                        >
                          {property.title}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-ink/65">{property.city}</td>
                      <td className="px-4 py-3 text-ink/65">
                        {formatCurrency(property.totalValue)}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={property.status} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </Reveal>
    </div>
  );
}

function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="rounded-2xl border border-line bg-white/70 p-5 shadow-[0_18px_40px_-36px_rgba(11,46,43,0.5)]">
      <p className="text-xs uppercase tracking-[0.14em] text-ink/45">{label}</p>
      <p className="mt-3 font-display text-2xl font-bold text-ink">{value}</p>
      <p className="mt-1 text-xs text-ink/45">{hint}</p>
    </div>
  );
}

