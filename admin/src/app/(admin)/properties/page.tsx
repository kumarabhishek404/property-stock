"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { deleteProperty, getAdminProperties, updateProperty } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { formatCurrency, titleCase } from "@/lib/format";
import type { Property, PropertyStatus } from "@/lib/types";
import { Select } from "@/components/Select";
import { ErrorState, LoadingState, Pagination } from "@/components/ui";

const PAGE_SIZE = 8;

const TYPE_OPTIONS = [
  { value: "", label: "All types" },
  { value: "land", label: "Land / Plot" },
  { value: "residential", label: "Residential" },
  { value: "commercial", label: "Commercial" },
  { value: "industrial", label: "Industrial" },
];

const LISTING_OPTIONS = [
  { value: "", label: "Buy / Sell / Rent" },
  { value: "buy", label: "Buy" },
  { value: "sell", label: "Sell" },
  { value: "rent", label: "Rent" },
];

const TABS = [
  { key: "all", label: "All" },
  { key: "listed", label: "Active" },
  { key: "draft", label: "Draft / Pending" },
  { key: "sold", label: "Sold" },
  { key: "archived", label: "Archived" },
  { key: "featured", label: "Featured" },
] as const;

function PropertiesContent() {
  const { token } = useAuth();
  const searchParams = useSearchParams();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [tab, setTab] = useState<string>(
    searchParams.get("featured") === "1"
      ? "featured"
      : searchParams.get("status") || "all",
  );
  const [typeFilter, setTypeFilter] = useState("");
  const [listingType, setListingType] = useState(
    searchParams.get("listingType") || "",
  );
  const [busyId, setBusyId] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const load = async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      setProperties(await getAdminProperties(token));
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
      if (tab === "featured" && !p.featured) return false;
      if (tab !== "all" && tab !== "featured" && p.status !== tab) return false;
      if (typeFilter && p.type !== typeFilter) return false;
      if (listingType && (p.listingType || "buy") !== listingType) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        (p.listedBy?.name || "").toLowerCase().includes(q) ||
        (p.listedBy?.phone || "").includes(q)
      );
    });
  }, [properties, query, tab, typeFilter, listingType]);

  useEffect(() => {
    setPage(1);
  }, [query, tab, typeFilter, listingType]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paged = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, currentPage]);

  const setStatus = async (property: Property, status: PropertyStatus) => {
    if (!token) return;
    setBusyId(property.id);
    try {
      const updated = await updateProperty(property.id, { status }, token);
      setProperties((prev) =>
        prev.map((p) => (p.id === property.id ? { ...p, ...updated } : p)),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Status update failed");
    } finally {
      setBusyId(null);
    }
  };

  const toggleFeatured = async (property: Property) => {
    if (!token) return;
    setBusyId(property.id);
    try {
      const updated = await updateProperty(
        property.id,
        { featured: !property.featured },
        token,
      );
      setProperties((prev) =>
        prev.map((p) => (p.id === property.id ? { ...p, ...updated } : p)),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Feature toggle failed");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (property: Property) => {
    if (!token) return;
    if (!window.confirm(`Delete “${property.title}”?`)) return;
    setBusyId(property.id);
    try {
      await deleteProperty(property.id, token);
      setProperties((prev) => prev.filter((p) => p.id !== property.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <LoadingState label="Loading properties…" />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-ink">
            Property management
          </h1>
          <p className="mt-1 text-sm text-muted">
            Approve, publish, feature and control listing visibility.
          </p>
        </div>
        <Link href="/properties/new" className="btn-primary">
          New property
        </Link>
      </div>

      {error ? <ErrorState message={error} /> : null}

      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`rounded-md px-3 py-1.5 text-sm font-semibold ${
              tab === t.key
                ? "bg-primary text-[#f7f8f2]"
                : "border border-line bg-white text-ink"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="card grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <input
          className="field"
          placeholder="Search ID, title, city, owner…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <Select
          aria-label="Filter by type"
          value={typeFilter}
          onChange={setTypeFilter}
          options={TYPE_OPTIONS}
        />
        <Select
          aria-label="Filter by listing type"
          value={listingType}
          onChange={setListingType}
          options={LISTING_OPTIONS}
        />
        <p className="flex items-center text-sm text-muted">
          Showing {filtered.length} of {properties.length}
        </p>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-line bg-sand/50 text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3">Property</th>
                <th className="px-4 py-3">Owner</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">City</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paged.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-muted">
                    No properties match these filters.
                  </td>
                </tr>
              ) : (
                paged.map((p) => (
                  <tr key={p.id} className="border-b border-line/70 last:border-0">
                    <td className="px-4 py-3">
                      <Link
                        href={`/properties/${p.id}/edit`}
                        className="font-semibold hover:text-primary"
                      >
                        {p.title}
                      </Link>
                      <p className="text-xs text-muted">{p.id.slice(0, 8)}…</p>
                      {p.featured ? (
                        <span className="badge mt-1 bg-gold/20 text-[#8a6a10]">
                          Featured
                        </span>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 text-muted">
                      {p.listedBy?.name || "—"}
                      {p.listedBy?.phone ? (
                        <p className="text-xs">{p.listedBy.phone}</p>
                      ) : null}
                    </td>
                    <td className="px-4 py-3">
                      {titleCase(p.type)}
                      <p className="text-xs text-muted">
                        {titleCase(p.listingType || "buy")}
                      </p>
                    </td>
                    <td className="px-4 py-3">{p.city}</td>
                    <td className="px-4 py-3">{formatCurrency(p.totalValue)}</td>
                    <td className="px-4 py-3">
                      <span className="badge bg-primary/10 text-primary">
                        {titleCase(p.status)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="table-actions">
                        {p.status === "draft" ? (
                          <button
                            type="button"
                            disabled={busyId === p.id}
                            className="table-action table-action-success"
                            onClick={() => void setStatus(p, "listed")}
                          >
                            Publish
                          </button>
                        ) : null}
                        {p.status === "listed" ? (
                          <button
                            type="button"
                            disabled={busyId === p.id}
                            className="table-action table-action-warning"
                            onClick={() => void setStatus(p, "draft")}
                          >
                            Unpublish
                          </button>
                        ) : null}
                        <button
                          type="button"
                          disabled={busyId === p.id}
                          className="table-action table-action-primary"
                          onClick={() => void toggleFeatured(p)}
                        >
                          {p.featured ? "Unfeature" : "Feature"}
                        </button>
                        <Link
                          href={`/properties/${p.id}/edit`}
                          className="table-action table-action-neutral"
                        >
                          Edit
                        </Link>
                        <button
                          type="button"
                          disabled={busyId === p.id}
                          className="table-action table-action-danger"
                          onClick={() => void handleDelete(p)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <Pagination
          page={currentPage}
          pageSize={PAGE_SIZE}
          total={filtered.length}
          onPageChange={setPage}
        />
      </div>
    </div>
  );
}

export default function PropertiesPage() {
  return (
    <Suspense fallback={<LoadingState label="Loading properties…" />}>
      <PropertiesContent />
    </Suspense>
  );
}
