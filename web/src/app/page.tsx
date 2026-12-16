"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import PropertyCard from "@/components/PropertyCard";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/Motion";
import { api } from "@/lib/api";
import type { MediaAsset, Property } from "@/lib/types";

const HERO_FALLBACK = {
  url: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=2400&q=80",
  alt: "Open green land and plots under wide sky",
};

const STEPS = [
  {
    step: "01",
    title: "Pick a plot or jameen",
    body: "Browse open plots, farmland, and gated layouts with clear survey details and expected appreciation.",
  },
  {
    step: "02",
    title: "Invest any amount",
    body: "Put in ₹25,000 on a ₹1 crore land parcel and own a proportional share of the jameen.",
  },
  {
    step: "03",
    title: "Earn & exit",
    body: "Track land value growth in your portfolio, then sell part or all of your holding when you want liquidity.",
  },
];

export default function HomePage() {
  const [featured, setFeatured] = useState<Property[]>([]);
  const [hero, setHero] = useState(HERO_FALLBACK);

  useEffect(() => {
    api<Property[]>("/properties", { auth: false })
      .then((data) => setFeatured(data.slice(0, 3)))
      .catch(() => setFeatured([]));

    api<MediaAsset>("/media-assets/hero", { auth: false })
      .then((asset) =>
        setHero({
          url: asset.url || HERO_FALLBACK.url,
          alt: asset.alt || HERO_FALLBACK.alt,
        }),
      )
      .catch(() => setHero(HERO_FALLBACK));
  }, []);

  return (
    <>
      <section className="relative min-h-[calc(100vh-4.25rem)] overflow-hidden">
        <Image
          src={hero.url}
          alt={hero.alt}
          fill
          priority
          className="object-cover scale-105 animate-[soft-pulse_18s_ease-in-out_infinite]"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ink/88 via-ink/55 to-ink/15" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_78%,rgba(196,132,74,0.22),transparent_42%)]" />

        <div className="relative mx-auto flex min-h-[calc(100vh-4.25rem)] max-w-6xl flex-col justify-end px-4 pb-16 pt-24 sm:px-6 sm:pb-20 md:justify-center md:pb-0">
          <p className="animate-fade-up font-heading text-5xl font-bold tracking-tight text-cream sm:text-6xl md:text-7xl lg:text-8xl">
            PropertyStock
          </p>
          <h1 className="animate-fade-up animate-delay-1 mt-5 max-w-2xl font-heading text-2xl font-semibold leading-snug text-cream sm:text-3xl md:text-4xl">
            Own a share of jameen and plots — not a high-rise flat.
          </h1>
          <p className="animate-fade-up animate-delay-2 mt-4 max-w-lg text-base leading-relaxed text-cream/80 sm:text-lg">
            Fractional land investing for India. Start with open plots,
            farmland, and gated layouts — earn proportional upside as the land
            appreciates.
          </p>
          <div className="animate-fade-up animate-delay-3 mt-9 flex flex-wrap gap-3">
            <Link href="/properties" className="btn-primary !bg-cream !text-ink hover:!bg-sand">
              Browse plots & land
            </Link>
            <Link href="/login" className="btn-ghost">
              Try demo account
            </Link>
          </div>
        </div>
      </section>

      <section className="border-t border-line/80">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
          <Reveal className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-mint">
              How it works
            </p>
            <h2 className="mt-3 font-heading text-3xl font-semibold text-ink sm:text-4xl">
              Invest like equity. Own like land.
            </h2>
          </Reveal>
          <Stagger className="mt-10 grid gap-6 md:grid-cols-3">
            {STEPS.map((item) => (
              <StaggerItem key={item.step}>
                <div className="surface-panel h-full p-6">
                  <p className="font-heading text-sm font-semibold text-copper">
                    {item.step}
                  </p>
                  <h3 className="mt-3 font-heading text-xl font-semibold text-ink">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-ink/65">
                    {item.body}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {featured.length > 0 ? (
        <section className="border-t border-line/80 bg-sand/40">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
            <Reveal className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-mint">
                  Live land inventory
                </p>
                <h2 className="mt-3 font-heading text-3xl font-semibold text-ink">
                  Featured plots & jameen
                </h2>
              </div>
              <Link
                href="/properties"
                className="text-sm font-semibold text-forest transition hover:text-mint"
              >
                View all land listings →
              </Link>
            </Reveal>
            <Stagger className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3" delay={0.08}>
              {featured.map((property) => (
                <StaggerItem key={property.id}>
                  <PropertyCard property={property} />
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>
      ) : null}

      <section className="border-t border-line/80">
        <Reveal className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 px-4 py-16 sm:px-6 md:flex-row md:items-center md:py-20">
          <div className="max-w-xl">
            <h2 className="font-heading text-3xl font-semibold text-ink">
              Ready to build a land portfolio?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink/65 sm:text-base">
              Sign in with the demo investor account or create your own — then
              browse plots, invest fractionally, request listings, and sell.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/login" className="btn-primary">
              Sign in to invest
            </Link>
            <Link
              href="/properties"
              className="rounded-xl border border-line bg-white/70 px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-forest hover:text-forest"
            >
              Explore plots
            </Link>
          </div>
        </Reveal>
      </section>
    </>
  );
}
