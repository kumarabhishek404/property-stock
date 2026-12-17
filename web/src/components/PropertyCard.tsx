"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { Property } from "@/lib/types";
import { formatINR, titleCase, toNumber } from "@/lib/format";
import { SITE } from "@/lib/site";

const FALLBACK =
  "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80";

type Props = {
  property: Property;
  listingType?: "Buy" | "Rent" | "Featured";
};

export default function PropertyCard({ property, listingType = "Buy" }: Props) {
  const primary = property.images?.[0] || FALLBACK;
  const [image, setImage] = useState(primary);
  const area = property.areaSqft
    ? `${toNumber(property.areaSqft).toLocaleString("en-IN")} sq.ft`
    : null;

  return (
    <article className="group overflow-hidden rounded-lg border border-line bg-white shadow-[0_16px_40px_-32px_rgba(11,53,36,0.45)] transition duration-300 hover:-translate-y-1.5 hover:border-primary/25 hover:shadow-[0_28px_56px_-30px_rgba(11,53,36,0.5)]">
      <Link href={`/properties/${property.id}`} className="block">
        <div className="relative aspect-[16/10] overflow-hidden bg-sand">
          <Image
            src={image}
            alt={property.title}
            fill
            className="object-cover transition duration-700 group-hover:scale-[1.05]"
            sizes="(max-width: 768px) 100vw, 33vw"
            onError={() => {
              if (image !== FALLBACK) setImage(FALLBACK);
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/50 via-ink/5 to-transparent" />
          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
            <span className="rounded-md bg-white/95 px-2.5 py-1 text-[11px] font-bold text-ink shadow-sm">
              {titleCase(property.type)}
            </span>
            <span className="badge-gold">{listingType}</span>
          </div>
          {property.status === "listed" ? (
            <span className="absolute right-3 top-3 rounded-md bg-success px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
              Available
            </span>
          ) : null}
        </div>
      </Link>

      <div className="space-y-3.5 p-4 sm:p-5">
        <div>
          <Link href={`/properties/${property.id}`}>
            <h3 className="font-heading text-[1.05rem] font-extrabold leading-snug text-ink transition group-hover:text-primary sm:text-lg">
              {property.title}
            </h3>
          </Link>
          <p className="mt-1.5 text-sm font-medium text-muted">
            {property.city}, {property.state}
            {property.pincode ? ` · ${property.pincode}` : ""}
          </p>
        </div>

        <div className="flex items-end justify-between gap-3 border-t border-line/80 pt-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
              Price
            </p>
            <p className="mt-0.5 text-lg font-extrabold tracking-tight text-primary">
              {formatINR(property.totalValue)}
            </p>
          </div>
          {area ? (
            <div className="text-right">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
                Area
              </p>
              <p className="mt-0.5 text-sm font-bold text-ink">{area}</p>
            </div>
          ) : null}
        </div>

        <div className="flex gap-2 pt-0.5">
          <Link
            href={`/properties/${property.id}`}
            className="btn-primary flex-1 !min-h-10 !rounded-md !py-2.5 !text-sm !leading-none"
          >
            View details
          </Link>
          <a
            href={SITE.whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="btn-outline flex-1 !min-h-10 !rounded-md !py-2.5 !text-sm !leading-none"
          >
            Enquire
          </a>
        </div>
      </div>
    </article>
  );
}
