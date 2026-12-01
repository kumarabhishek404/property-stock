"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { deleteProperty, getAdminProperties } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import {
  formatCurrency,
  formatPercent,
  titleCase,
} from "@/lib/format";
import type { Property, PropertyStatus } from "@/lib/types";
import { Select } from "@/components/Select";
import { StatusBadge } from "@/components/StatusBadge";
import { Reveal } from "@/components/motion/Motion";
import { ErrorState, LoadingState } from "@/components/ui";

export default function PropertiesPage() {
  const { token } = useAuth();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | PropertyStatus>("all");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const load = async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const data = await getAdminProperties(token);
      setProperties(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load properties");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return properties.filter((p) => {
      const matchesStatus =
        statusFilter === "all" ? true : p.status === statusFilter;
      const matchesQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        p.type.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [properties, query, statusFilter]);

  const handleDelete = async (property: Property) => {
    if (!token) return;
    const ok = window.confirm(
      `Delete “${property.title}”? This cannot be undone.`,
    );
    if (!ok) return;

    setDeletingId(property.id);
    try {
      await deleteProperty(property.id, token);
      setProperties((prev) => prev.filter((p) => p.id !== property.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) return <LoadingState label="Loading properties…" />;
  if (error && properties.length === 0) return <ErrorState message={error} />;

  return (
    <div className="space-y-6">
      <Reveal className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink">
            Properties
          </h1>
          <p className="mt-1 text-sm text-ink/55">
            Manage listings across draft, live, and closed states
          </p>
        </div>
        <Link
          href="/properties/new"
          className="rounded-xl bg-forest px-4 py-2.5 text-sm font-semibold text-cream transition hover:bg-ink"
        >
          New property
        </Link>
      </Reveal>

      {error ? <ErrorState message={error} /> : null}

      <Reveal className="flex flex-wrap gap-3" delay={0.05}>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search title, city, type…"
          className="field max-w-sm"
        />
        <Select
          aria-label="Filter by status"
          className="max-w-[200px]"
          value={statusFilter}
          onChange={(next) =>
            setStatusFilter(next as "all" | PropertyStatus)
          }
          options={[
            { value: "all", label: "All statuses" },
            { value: "draft", label: titleCase("draft") },
            { value: "listed", label: titleCase("listed") },
            { value: "fully_funded", label: titleCase("fully_funded") },
            { value: "sold", label: titleCase("sold") },
            { value: "archived", label: titleCase("archived") },
          ]}
        />
      </Reveal>

      <Reveal delay={0.08}>
        <div className="overflow-x-auto rounded-2xl border border-line bg-white/70">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-line bg-sand/60 text-xs uppercase tracking-wide text-ink/50">
            <tr>
              <th className="px-4 py-3 font-medium">Property</th>
              <th className="px-4 py-3 font-medium">Type</th>
              <th className="px-4 py-3 font-medium">Location</th>
              <th className="px-4 py-3 font-medium">Value</th>
              <th className="px-4 py-3 font-medium">Return</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-ink/45">
                  No properties match your filters.
                </td>
              </tr>
            ) : (
              filtered.map((property) => (
                <tr
                  key={property.id}
                  className="border-b border-line/70 transition hover:bg-sand/35 last:border-0"
                >
                  <td className="px-4 py-3">
                    <p className="font-medium text-ink">{property.title}</p>
                    <p className="text-xs text-ink/45">
                      Min {formatCurrency(property.minInvestment)}
                    </p>
                  </td>
                  <td className="px-4 py-3 capitalize text-ink/65">
                    {property.type}
                  </td>
                  <td className="px-4 py-3 text-ink/65">
                    {property.city}, {property.state}
                  </td>
                  <td className="px-4 py-3 text-ink/65">
                    {formatCurrency(property.totalValue)}
                  </td>
                  <td className="px-4 py-3 text-ink/65">
                    {formatPercent(property.expectedReturnPercent)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={property.status} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <Link
                        href={`/properties/${property.id}/edit`}
                        className="rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-ink transition hover:border-mint hover:text-mint"
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        disabled={deletingId === property.id}
                        onClick={() => handleDelete(property)}
                        className="rounded-lg border border-copper/30 px-2.5 py-1.5 text-xs font-medium text-copper transition hover:bg-copper/10 disabled:opacity-50"
                      >
                        {deletingId === property.id ? "…" : "Delete"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        </div>
      </Reveal>
    </div>
  );
}
