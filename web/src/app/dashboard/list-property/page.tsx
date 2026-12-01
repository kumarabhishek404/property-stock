"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { FadeIn } from "@/components/motion/Motion";
import { Select } from "@/components/Select";
import { api, ApiError } from "@/lib/api";
import { titleCase } from "@/lib/format";
import type { PropertyType } from "@/lib/types";

const TYPES: PropertyType[] = [
  "land",
  "residential",
  "commercial",
  "industrial",
];

type ListingRequest = {
  id: string;
  title: string;
  status: string;
};

export default function RequestListingPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: "",
    description: "",
    type: "land" as PropertyType,
    city: "",
    state: "",
    address: "",
    pincode: "",
    totalValue: "",
    minInvestment: "10000",
    expectedReturnPercent: "8",
    images: "",
    areaSqft: "",
    bedrooms: "",
    bathrooms: "",
    amenities: "",
  });

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const images = form.images
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);
      const amenities = form.amenities
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      await api<ListingRequest>("/listing-requests", {
        method: "POST",
        body: {
          title: form.title,
          description: form.description,
          type: form.type,
          city: form.city,
          state: form.state,
          address: form.address,
          pincode: form.pincode || undefined,
          totalValue: Number(form.totalValue),
          minInvestment: Number(form.minInvestment) || undefined,
          expectedReturnPercent: Number(form.expectedReturnPercent) || undefined,
          images: images.length ? images : undefined,
          areaSqft: form.areaSqft ? Number(form.areaSqft) : undefined,
          bedrooms: form.bedrooms ? Number(form.bedrooms) : undefined,
          bathrooms: form.bathrooms ? Number(form.bathrooms) : undefined,
          amenities: amenities.length ? amenities : undefined,
        },
      });
      router.push("/dashboard/my-listings");
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Failed to submit listing request",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <FadeIn className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-mint">
        Listing request
      </p>
      <h1 className="mt-2 font-heading text-3xl font-semibold text-ink">
        Request a plot / jameen listing
      </h1>
      <p className="mt-2 text-sm text-ink/65">
        Only admins can publish listings. Submit your land or plot details and
        an admin will review and approve them.
      </p>

      <form onSubmit={onSubmit} className="surface-panel mt-8 space-y-5 p-5 sm:p-6">
        <label className="block">
          <span className="label">Title</span>
          <input
            className="input-field"
            required
            minLength={3}
            value={form.title}
            onChange={(e) => update("title", e.target.value)}
          />
        </label>

        <label className="block">
          <span className="label">Description</span>
          <textarea
            className="input-field min-h-28"
            required
            minLength={10}
            value={form.description}
            onChange={(e) => update("description", e.target.value)}
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="block">
            <span className="label">Type</span>
            <Select
              aria-label="Property type"
              value={form.type}
              onChange={(next) => update("type", next as PropertyType)}
              options={TYPES.map((t) => ({
                value: t,
                label: titleCase(t),
              }))}
            />
          </div>
          <label className="block">
            <span className="label">Total value (INR)</span>
            <input
              className="input-field"
              type="number"
              min={1000}
              required
              value={form.totalValue}
              onChange={(e) => update("totalValue", e.target.value)}
            />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="label">City</span>
            <input
              className="input-field"
              required
              value={form.city}
              onChange={(e) => update("city", e.target.value)}
            />
          </label>
          <label className="block">
            <span className="label">State</span>
            <input
              className="input-field"
              required
              value={form.state}
              onChange={(e) => update("state", e.target.value)}
            />
          </label>
        </div>

        <label className="block">
          <span className="label">Address</span>
          <input
            className="input-field"
            required
            value={form.address}
            onChange={(e) => update("address", e.target.value)}
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-3">
          <label className="block">
            <span className="label">Pincode</span>
            <input
              className="input-field"
              value={form.pincode}
              onChange={(e) => update("pincode", e.target.value)}
            />
          </label>
          <label className="block">
            <span className="label">Min investment</span>
            <input
              className="input-field"
              type="number"
              value={form.minInvestment}
              onChange={(e) => update("minInvestment", e.target.value)}
            />
          </label>
          <label className="block">
            <span className="label">Expected return %</span>
            <input
              className="input-field"
              type="number"
              step="0.1"
              value={form.expectedReturnPercent}
              onChange={(e) => update("expectedReturnPercent", e.target.value)}
            />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <label className="block">
            <span className="label">Area sqft</span>
            <input
              className="input-field"
              type="number"
              value={form.areaSqft}
              onChange={(e) => update("areaSqft", e.target.value)}
            />
          </label>
          <label className="block">
            <span className="label">Bedrooms</span>
            <input
              className="input-field"
              type="number"
              value={form.bedrooms}
              onChange={(e) => update("bedrooms", e.target.value)}
            />
          </label>
          <label className="block">
            <span className="label">Bathrooms</span>
            <input
              className="input-field"
              type="number"
              value={form.bathrooms}
              onChange={(e) => update("bathrooms", e.target.value)}
            />
          </label>
        </div>

        <label className="block">
          <span className="label">Image URLs (one per line)</span>
          <textarea
            className="input-field min-h-24"
            value={form.images}
            onChange={(e) => update("images", e.target.value)}
            placeholder="https://..."
          />
        </label>

        <label className="block">
          <span className="label">Amenities (comma separated)</span>
          <input
            className="input-field"
            value={form.amenities}
            onChange={(e) => update("amenities", e.target.value)}
          />
        </label>

        {error ? (
          <p className="rounded-xl border border-copper/40 bg-copper/10 px-3 py-2 text-sm">
            {error}
          </p>
        ) : null}

        <button type="submit" disabled={loading} className="btn-primary disabled:opacity-60">
          {loading ? "Submitting…" : "Submit for admin approval"}
        </button>
      </form>
    </FadeIn>
  );
}
