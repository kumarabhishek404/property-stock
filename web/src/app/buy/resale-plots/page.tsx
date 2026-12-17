"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import PropertyCard from "@/components/PropertyCard";
import { api } from "@/lib/api";
import type { Property } from "@/lib/types";

export default function ResalePlotsPage() {
  const [items, setItems] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api<Property[]>("/properties", { auth: false })
      .then((data) => setItems(data.filter((p) => p.type === "land")))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Link href="/buy" className="text-sm font-semibold text-primary">
        ← All buy listings
      </Link>
      <h1 className="mt-3 font-heading text-3xl font-extrabold text-ink">
        Resale Plots
      </h1>
      <p className="font-hindi mt-2 text-muted">
        खुले प्लॉट और जमीन — verified listings with locality clarity.
      </p>
      {loading ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="skeleton h-72" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="surface-panel mt-8 px-6 py-12 text-center">
          <p className="font-semibold">No resale plots listed yet</p>
          <Link href="/sell" className="btn-primary mt-4 inline-flex">
            List your plot
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((p) => (
            <PropertyCard key={p.id} property={p} />
          ))}
        </div>
      )}
    </div>
  );
}
