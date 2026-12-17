"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import PropertyCard from "@/components/PropertyCard";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { SITE } from "@/lib/site";
import type { Property } from "@/lib/types";

const CATEGORIES = [
  "Houses",
  "Apartments",
  "Flats",
  "Shops",
  "Offices",
  "Warehouses",
  "PG / Hostels",
  "Commercial Spaces",
] as const;

export default function RentPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const listHref = user ? "/dashboard/list-property" : "/login?next=/dashboard/list-property";

  useEffect(() => {
    api<Property[]>("/properties", { auth: false })
      .then((data) =>
        setItems(
          data.filter((p) => p.type === "residential" || p.type === "commercial"),
        ),
      )
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="bg-ivory">
      <section className="border-b border-line bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
            Rent Property
          </p>
          <h1 className="mt-2 font-heading text-3xl font-extrabold text-ink sm:text-4xl">
            किराये पर लें या दें
          </h1>
          <p className="mt-3 max-w-2xl text-muted">
            Two clear paths — find a rental, or list your property for tenants
            with admin-managed approvals.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="surface-panel p-6">
              <p className="text-xs font-bold tracking-[0.14em] text-gold">A</p>
              <h2 className="mt-2 font-heading text-xl font-bold text-ink">
                I want to rent a property
              </h2>
              <p className="mt-2 text-sm text-muted">
                Filter by budget, furnishing, bedrooms and locality.
              </p>
              <a href="#rentals" className="btn-primary mt-5 inline-flex">
                Browse rentals
              </a>
            </div>
            <div className="surface-panel p-6">
              <p className="text-xs font-bold tracking-[0.14em] text-gold">B</p>
              <h2 className="mt-2 font-heading text-xl font-bold text-ink">
                I want to give my property on rent
              </h2>
              <p className="mt-2 text-sm text-muted">
                Submit rent, deposit, amenities, photos — we handle tenant enquiries.
              </p>
              <Link href={listHref} className="btn-gold mt-5 inline-flex">
                List for rent
              </Link>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <span
                key={c}
                className="rounded-md border border-line bg-sand/70 px-3 py-1.5 text-xs font-semibold text-ink/80"
              >
                {c}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section id="rentals" className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="font-heading text-2xl font-extrabold text-ink">
              Available for rent
            </h2>
            <p className="mt-1 text-sm text-muted">
              Contact via WhatsApp or property detail enquiry.
            </p>
          </div>
          <a href={SITE.whatsappUrl} target="_blank" rel="noreferrer" className="text-sm font-semibold text-primary">
            Ask JWB →
          </a>
        </div>

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="skeleton h-72" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="surface-panel px-6 py-12 text-center">
            <p className="font-semibold text-ink">No rental listings yet</p>
            <Link href={listHref} className="btn-primary mt-4 inline-flex">
              Be the first landlord
            </Link>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((p) => (
              <PropertyCard key={p.id} property={p} listingType="Rent" />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
