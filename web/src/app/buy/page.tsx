"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import PropertyCard from "@/components/PropertyCard";
import { Select } from "@/components/Select";
import { api } from "@/lib/api";
import type { Property } from "@/lib/types";
import { toNumber } from "@/lib/format";

const TYPE_OPTIONS = [
  { value: "", label: "All" },
  { value: "land", label: "Plot / Land" },
  { value: "residential", label: "Residential" },
  { value: "commercial", label: "Commercial" },
  { value: "industrial", label: "Industrial" },
];

const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
];

const CATEGORIES = [
  { href: "/buy/resale-plots", label: "Resale Plots", type: "land" },
  { href: "/buy/company-projects", label: "Builder / Company Projects", type: "" },
  { href: "/buy", label: "Ready-to-Move Houses", type: "residential" },
  { href: "/buy", label: "Apartments / Flats", type: "residential" },
  { href: "/buy", label: "Commercial Properties", type: "commercial" },
  { href: "/buy", label: "Agricultural Land", type: "land" },
] as const;

function BuyContent() {
  const searchParams = useSearchParams();
  const [items, setItems] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [type, setType] = useState(searchParams.get("type") || "");
  const [city, setCity] = useState(searchParams.get("city") || "Prayagraj");
  const [sort, setSort] = useState("newest");
  const [view, setView] = useState<"list" | "map">("list");

  useEffect(() => {
    api<Property[]>("/properties", { auth: false })
      .then(setItems)
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    let list = [...items];
    const maxPrice = searchParams.get("maxPrice");
    const locality = searchParams.get("locality");
    const pincode = searchParams.get("pincode");

    if (type) list = list.filter((p) => p.type === type);
    if (city) {
      list = list.filter((p) =>
        p.city.toLowerCase().includes(city.toLowerCase()),
      );
    }
    if (locality) {
      list = list.filter(
        (p) =>
          p.address?.toLowerCase().includes(locality.toLowerCase()) ||
          p.city.toLowerCase().includes(locality.toLowerCase()),
      );
    }
    if (pincode) list = list.filter((p) => p.pincode === pincode);
    if (maxPrice) {
      list = list.filter((p) => toNumber(p.totalValue) <= Number(maxPrice));
    }

    if (sort === "price-asc") {
      list.sort((a, b) => toNumber(a.totalValue) - toNumber(b.totalValue));
    } else if (sort === "price-desc") {
      list.sort((a, b) => toNumber(b.totalValue) - toNumber(a.totalValue));
    } else {
      list.sort(
        (a, b) =>
          new Date(b.createdAt || 0).getTime() -
          new Date(a.createdAt || 0).getTime(),
      );
    }
    return list;
  }, [items, type, city, sort, searchParams]);

  return (
    <div className="bg-ivory">
      <section className="border-b border-line bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
            Buy Property
          </p>
          <h1 className="mt-2 font-heading text-3xl font-extrabold text-ink sm:text-4xl">
            Find your next property in Prayagraj
          </h1>
          <p className="font-hindi mt-3 max-w-2xl text-muted">
            प्रॉपर्टी खरीदें — plots, houses, flats और commercial listings with
            clear filters.
          </p>

          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.label}
                href={cat.href}
                onClick={() => cat.type && setType(cat.type)}
                className="surface-panel px-4 py-4 text-sm font-semibold text-ink transition hover:border-primary/40"
              >
                {cat.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="surface-panel flex flex-col gap-3 p-4 sm:flex-row sm:flex-wrap sm:items-end">
          <label className="min-w-[140px] flex-1">
            <span className="label">City</span>
            <input
              className="input-field"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
          </label>
          <label className="min-w-[140px] flex-1">
            <span className="label">Type</span>
            <Select
              aria-label="Property type"
              value={type}
              onChange={setType}
              options={TYPE_OPTIONS}
            />
          </label>
          <label className="min-w-[140px] flex-1">
            <span className="label">Sort</span>
            <Select
              aria-label="Sort listings"
              value={sort}
              onChange={setSort}
              options={SORT_OPTIONS}
            />
          </label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setView("list")}
              className={`rounded-md px-4 py-2.5 text-sm font-semibold ${
                view === "list" ? "bg-primary text-ivory" : "border border-line bg-white"
              }`}
            >
              List
            </button>
            <button
              type="button"
              onClick={() => setView("map")}
              className={`rounded-md px-4 py-2.5 text-sm font-semibold ${
                view === "map" ? "bg-primary text-ivory" : "border border-line bg-white"
              }`}
            >
              Map
            </button>
          </div>
        </div>

        {view === "map" ? (
          <div className="surface-panel mt-6 flex min-h-[360px] items-center justify-center p-8 text-center">
            <div>
              <p className="font-heading text-xl font-bold text-ink">
                Map discovery coming next
              </p>
              <p className="mt-2 max-w-md text-sm text-muted">
                Google Maps / Mapbox pins, distance filters and exact vs approximate
                location visibility will connect here in the marketplace map phase.
              </p>
              <p className="mt-4 text-sm font-medium text-primary">
                {filtered.length} properties match your filters
              </p>
            </div>
          </div>
        ) : loading ? (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="skeleton h-72" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="surface-panel mt-6 px-6 py-14 text-center">
            <p className="font-semibold text-ink">No properties match these filters</p>
            <button
              type="button"
              className="btn-primary mt-4"
              onClick={() => {
                setType("");
                setCity("");
              }}
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((p) => (
              <PropertyCard key={p.id} property={p} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default function BuyPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <div className="loader-ring" />
        </div>
      }
    >
      <BuyContent />
    </Suspense>
  );
}
