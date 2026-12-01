"use client";

import { FormEvent, useEffect, useState } from "react";
import PropertyCard from "@/components/PropertyCard";
import { Select } from "@/components/Select";
import {
  LoadingBlock,
  Reveal,
  Stagger,
  StaggerItem,
} from "@/components/motion/Motion";
import { api, ApiError } from "@/lib/api";
import type { Property, PropertyType } from "@/lib/types";

const TYPES: Array<{ value: "" | PropertyType; label: string }> = [
  { value: "", label: "All types" },
  { value: "land", label: "Land / Plots" },
  { value: "residential", label: "Residential" },
  { value: "commercial", label: "Commercial" },
  { value: "industrial", label: "Industrial" },
];

export default function PropertiesPage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [city, setCity] = useState("");
  const [type, setType] = useState<"" | PropertyType>("");

  async function load(filters?: {
    search?: string;
    city?: string;
    type?: string;
  }) {
    setLoading(true);
    setError(null);
    try {
      const data = await api<Property[]>("/properties", {
        auth: false,
        query: {
          search: filters?.search,
          city: filters?.city,
          type: filters?.type || undefined,
        },
      });
      setProperties(data);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to load properties",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    load({ search, city, type });
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <Reveal className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-mint">
          Land marketplace
        </p>
        <h1 className="mt-2 font-heading text-3xl font-semibold text-ink sm:text-4xl">
          Browse plots & jameen
        </h1>
        <p className="mt-3 text-ink/65">
          Filter by city, land type, or keyword — open a listing for survey
          details, plot photos, and fractional ownership preview.
        </p>
      </Reveal>

      <Reveal delay={0.06}>
        <form
          onSubmit={onSubmit}
          className="surface-panel mt-8 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          <label>
            <span className="label">Search</span>
            <input
              className="input-field"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Title or address"
            />
          </label>
          <label>
            <span className="label">City</span>
            <input
              className="input-field"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="e.g. Bengaluru"
            />
          </label>
          <div>
            <span className="label">Type</span>
            <Select
              aria-label="Property type"
              value={type}
              onChange={(next) => setType(next as "" | PropertyType)}
              options={TYPES.map((t) => ({
                value: t.value,
                label: t.label,
              }))}
            />
          </div>
          <div className="flex items-end">
            <button type="submit" className="btn-primary w-full">
              Apply filters
            </button>
          </div>
        </form>
      </Reveal>

      {loading ? (
        <LoadingBlock label="Loading listings…" />
      ) : error ? (
        <p className="mt-10 rounded-xl border border-copper/40 bg-copper/10 px-4 py-3 text-sm">
          {error}
        </p>
      ) : properties.length === 0 ? (
        <Reveal className="mt-10">
          <p className="text-sm text-ink/60">No properties match these filters.</p>
        </Reveal>
      ) : (
        <Stagger className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {properties.map((property) => (
            <StaggerItem key={property.id}>
              <PropertyCard property={property} />
            </StaggerItem>
          ))}
        </Stagger>
      )}
    </div>
  );
}
