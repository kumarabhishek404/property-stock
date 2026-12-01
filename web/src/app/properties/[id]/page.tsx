"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import ImageSlider from "@/components/ImageSlider";
import InvestPanel from "@/components/InvestPanel";
import { LoadingBlock, Reveal } from "@/components/motion/Motion";
import { api, ApiError } from "@/lib/api";
import {
  formatINR,
  formatNumber,
  formatPercent,
  titleCase,
  toNumber,
} from "@/lib/format";
import type { Property } from "@/lib/types";

export default function PropertyDetailPage() {
  const params = useParams<{ id: string }>();
  const [property, setProperty] = useState<Property | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await api<Property>(`/properties/${params.id}`, {
          auth: false,
        });
        if (active) setProperty(data);
      } catch (err) {
        if (active) {
          setError(
            err instanceof ApiError ? err.message : "Property not found",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [params.id]);

  if (loading) {
    return <LoadingBlock label="Loading property…" />;
  }

  if (error || !property) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16">
        <p className="rounded-md border border-copper/40 bg-copper/10 px-4 py-3 text-sm">
          {error || "Property not found"}
        </p>
      </div>
    );
  }

  const funded =
    toNumber(property.totalValue) > 0
      ? ((toNumber(property.totalValue) - toNumber(property.availableValue)) /
          toNumber(property.totalValue)) *
        100
      : 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <Reveal>
        <ImageSlider
          images={property.images ?? []}
          alt={property.title}
          eyebrow={`${titleCase(property.type)} · ${property.city}, ${property.state}`}
          title={property.title}
        />
      </Reveal>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_0.9fr]">
        <Reveal className="space-y-8" delay={0.06}>
          <section>
            <h2 className="font-heading text-xl font-semibold text-ink">
              About this listing
            </h2>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-ink/70 sm:text-base">
              {property.description}
            </p>
          </section>

          <section className="grid grid-cols-2 gap-4 border-y border-line py-6 sm:grid-cols-4">
            <Metric label="Total value" value={formatINR(property.totalValue)} />
            <Metric
              label="Min investment"
              value={formatINR(property.minInvestment)}
            />
            <Metric
              label="Expected return"
              value={formatPercent(property.expectedReturnPercent)}
            />
            <Metric label="Funded" value={`${Math.round(funded)}%`} />
          </section>

          <section className="grid gap-3 text-sm text-ink/75 sm:grid-cols-2">
            <p>
              <span className="text-ink/45">Address</span>
              <br />
              {property.address}
              {property.pincode ? `, ${property.pincode}` : ""}
            </p>
            {property.areaSqft ? (
              <p>
                <span className="text-ink/45">Area</span>
                <br />
                {formatNumber(property.areaSqft)} sq.ft
              </p>
            ) : null}
            {property.bedrooms != null ? (
              <p>
                <span className="text-ink/45">Bedrooms</span>
                <br />
                {property.bedrooms}
              </p>
            ) : null}
            {property.bathrooms != null ? (
              <p>
                <span className="text-ink/45">Bathrooms</span>
                <br />
                {property.bathrooms}
              </p>
            ) : null}
          </section>

          {property.amenities && property.amenities.length > 0 ? (
            <section>
              <h2 className="font-heading text-xl font-semibold text-ink">
                Amenities
              </h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {property.amenities.map((item) => (
                  <li
                    key={item}
                    className="rounded-md border border-line bg-sand/60 px-3 py-1.5 text-sm text-ink/75"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </Reveal>

        <Reveal className="lg:sticky lg:top-24 lg:self-start" delay={0.12}>
          <InvestPanel property={property} />
        </Reveal>
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-ink/45">{label}</p>
      <p className="mt-1 font-medium text-ink">{value}</p>
    </div>
  );
}
