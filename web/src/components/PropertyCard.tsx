"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { Property } from "@/lib/types";
import { formatINR, formatPercent, titleCase, toNumber } from "@/lib/format";

const FALLBACK =
  "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80";

type Props = {
  property: Property;
};

export default function PropertyCard({ property }: Props) {
  const primary = property.images?.[0] || FALLBACK;
  const [image, setImage] = useState(primary);
  const imageCount = property.images?.length ?? 0;
  const funded =
    toNumber(property.totalValue) > 0
      ? ((toNumber(property.totalValue) - toNumber(property.availableValue)) /
          toNumber(property.totalValue)) *
        100
      : 0;

  return (
    <Link
      href={`/properties/${property.id}`}
      className="group block overflow-hidden rounded-2xl border border-line bg-white/75 shadow-[0_18px_40px_-34px_rgba(11,46,43,0.55)] transition duration-300 hover:-translate-y-1 hover:border-mint/40 hover:shadow-[0_24px_50px_-28px_rgba(11,46,43,0.55)]"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-sand">
        <Image
          src={image}
          alt={property.title}
          fill
          className="object-cover transition duration-700 group-hover:scale-[1.04]"
          sizes="(max-width: 768px) 100vw, 33vw"
          onError={() => {
            if (image !== FALLBACK) setImage(FALLBACK);
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/35 via-transparent to-transparent opacity-80" />
        <div className="absolute left-3 top-3 rounded-full bg-cream/95 px-2.5 py-1 text-xs font-semibold text-ink backdrop-blur">
          {titleCase(property.type)}
        </div>
        {imageCount > 1 ? (
          <div className="absolute right-3 top-3 rounded-full bg-ink/55 px-2.5 py-1 text-xs font-medium text-cream backdrop-blur">
            {imageCount} photos
          </div>
        ) : null}
      </div>
      <div className="space-y-4 p-4 sm:p-5">
        <div>
          <h3 className="font-heading text-lg font-semibold text-ink transition group-hover:text-forest">
            {property.title}
          </h3>
          <p className="mt-1 text-sm text-ink/55">
            {property.city}, {property.state}
          </p>
        </div>
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink/40">
              Total value
            </p>
            <p className="mt-1 font-semibold text-ink">
              {formatINR(property.totalValue)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink/40">
              Expected
            </p>
            <p className="mt-1 font-semibold text-mint">
              {formatPercent(property.expectedReturnPercent)}
            </p>
          </div>
        </div>
        <div>
          <div className="mb-1.5 flex justify-between text-xs text-ink/50">
            <span>From {formatINR(property.minInvestment)}</span>
            <span>{Math.round(funded)}% funded</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-sand">
            <div
              className="h-full rounded-full bg-gradient-to-r from-forest to-mint transition-all"
              style={{ width: `${Math.min(100, Math.max(0, funded))}%` }}
            />
          </div>
        </div>
      </div>
    </Link>
  );
}
