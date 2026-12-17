"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import HomeSearchBar from "@/components/HomeSearchBar";
import PropertyCard from "@/components/PropertyCard";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { SITE } from "@/lib/site";
import type { MediaAsset, Property } from "@/lib/types";

const HERO_FALLBACK = {
  url: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=2400&q=80",
  alt: "Indian residential plotted development",
};

const ACTIONS = [
  {
    href: "/buy",
    en: "BUY",
    hi: "प्रॉपर्टी खरीदें",
    desc: "Plots, houses, flats & commercial",
  },
  {
    href: "/sell",
    en: "SELL",
    hi: "प्रॉपर्टी बेचें",
    desc: "List with 4-side measurements",
  },
  {
    href: "/rent",
    en: "RENT",
    hi: "किराये पर लें या दें",
    desc: "Find or list rental homes",
  },
] as const;

const SERVICES = [
  {
    href: "/construction",
    title: "Construction Services",
    body: "घर बनाने से लेकर renovation तक — JWB के साथ।",
  },
  {
    href: "/legal-advisory",
    title: "Legal Advisory",
    body: "Registry, title check, mutation और rent agreements.",
  },
  {
    href: "/property-management",
    title: "Property Management",
    body: "Vacant property care, rent collection और reports.",
  },
  {
    href: "/property-security-system",
    title: "Property Security (PSS)",
    body: "Inspections, boundary wall और CCTV monitoring.",
  },
] as const;

const WHY = [
  "Direct, transparent property conversations — no runaround.",
  "Buy, sell and rent workflows under one trusted brand.",
  "Prayagraj-first, built to expand city by city.",
  "Admin-approved listings with visibility controls.",
  "Construction, legal, PMS and security in one ecosystem.",
  "Associate network for sourcing, sales and field work.",
] as const;

const FAQS = [
  {
    q: "Does JWB only work in Prayagraj?",
    a: "We launch with Prayagraj focus, but the platform is built for multi-city expansion across India.",
  },
  {
    q: "Can I browse without registering?",
    a: "Yes. Browse and search freely. Login is required for enquiries, listings and paid services.",
  },
  {
    q: "Are property documents public?",
    a: "No. Registry and ownership documents stay private — only authorised staff can access them.",
  },
] as const;

export default function HomePage() {
  const { user } = useAuth();
  const [listings, setListings] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [hero, setHero] = useState(HERO_FALLBACK);

  useEffect(() => {
    api<Property[]>("/properties", { auth: false })
      .then((data) => setListings(data))
      .catch(() => setListings([]))
      .finally(() => setLoading(false));

    api<MediaAsset>("/media-assets/hero", { auth: false })
      .then((asset) =>
        setHero({
          url: asset.url || HERO_FALLBACK.url,
          alt: asset.alt || HERO_FALLBACK.alt,
        }),
      )
      .catch(() => setHero(HERO_FALLBACK));
  }, []);

  const featured = listings.slice(0, 3);
  const recent = listings.slice(0, 6);
  const land = listings.filter((p) => p.type === "land").slice(0, 3);
  const residential = listings.filter((p) => p.type === "residential").slice(0, 3);
  const commercial = listings.filter((p) => p.type === "commercial").slice(0, 3);

  return (
    <>
      <section className="relative min-h-[88vh] overflow-hidden">
        <Image
          src={hero.url}
          alt={hero.alt}
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-[linear-gradient(105deg,rgba(11,53,36,0.92)_0%,rgba(6,74,40,0.72)_48%,rgba(11,53,36,0.45)_100%)]" />

        <div className="relative mx-auto flex min-h-[88vh] max-w-7xl flex-col justify-center px-4 py-16 sm:px-6">
          <p className="animate-fade-up section-eyebrow !text-gold">
            {SITE.brandFull} · {SITE.city}
          </p>
          <h1 className="font-hindi animate-fade-up animate-delay-1 mt-4 max-w-4xl text-[1.85rem] font-bold leading-[1.25] text-white sm:text-5xl lg:text-[3.35rem]">
            {SITE.promiseHi}
          </h1>
          <p className="font-hindi animate-fade-up animate-delay-2 mt-4 max-w-xl text-lg font-medium text-white/88 sm:text-xl">
            {SITE.promiseSubHi}
          </p>
          <p className="animate-fade-up animate-delay-2 mt-2 text-sm font-medium text-white/65">
            {SITE.taglineHi}
          </p>

          <div className="animate-fade-up animate-delay-3 mt-8 grid gap-3 sm:grid-cols-3">
            {ACTIONS.map((action) => (
              <Link
                key={action.href}
                href={action.href}
                className="group rounded-lg border border-white/20 bg-white/10 p-5 shadow-[0_18px_40px_-28px_rgba(0,0,0,0.55)] backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:border-gold/50 hover:bg-white/16"
              >
                <p className="text-[11px] font-extrabold tracking-[0.18em] text-gold">
                  {action.en}
                </p>
                <p className="font-hindi mt-2 text-xl font-bold text-white">
                  {action.hi}
                </p>
                <p className="mt-1.5 text-sm font-medium text-white/70">{action.desc}</p>
                <p className="mt-3 text-sm font-bold text-gold opacity-0 transition group-hover:opacity-100">
                  Continue →
                </p>
              </Link>
            ))}
          </div>

          <div className="animate-fade-up animate-delay-3 mt-8 w-full">
            <HomeSearchBar />
          </div>
        </div>
      </section>

      <ListingSection
        title="Featured Properties"
        subtitle="Handpicked listings from Prayagraj and nearby localities."
        href="/buy"
        loading={loading}
        items={featured}
        listingType="Featured"
      />

      <ListingSection
        title="Recently Added"
        subtitle="Fresh inventory approved for public discovery."
        href="/buy"
        loading={loading}
        items={recent}
      />

      <ListingSection
        title="Resale Plots & Land"
        subtitle="Open plots and jameen with clear location details."
        href="/buy/resale-plots"
        loading={loading}
        items={land.length ? land : recent.slice(0, 3)}
      />

      <ListingSection
        title="Residential Houses & Flats"
        subtitle="Ready homes for families looking to buy."
        href="/buy"
        loading={loading}
        items={residential.length ? residential : recent.slice(0, 3)}
      />

      <ListingSection
        title="Commercial Properties"
        subtitle="Shops, offices and business spaces."
        href="/buy"
        loading={loading}
        items={commercial.length ? commercial : recent.slice(0, 3)}
      />

      <section className="border-y border-line bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="section-eyebrow">Services</p>
              <h2 className="section-title">Complete real estate services</h2>
              <p className="section-sub">
                More than listings — construction, legal, management and security.
              </p>
            </div>
            <Link href="/associates" className="btn-primary !py-2.5 !text-sm">
              Become an Associate
            </Link>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SERVICES.map((s) => (
              <Link
                key={s.href}
                href={s.href}
                className="surface-panel group p-5 hover:-translate-y-1"
              >
                <h3 className="font-heading text-lg font-extrabold text-ink group-hover:text-primary">
                  {s.title}
                </h3>
                <p className="font-hindi mt-2 text-sm font-medium leading-relaxed text-muted">
                  {s.body}
                </p>
                <p className="mt-4 text-sm font-bold text-primary">Explore →</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <p className="section-eyebrow">Trust</p>
        <h2 className="section-title">Why choose JWB?</h2>
        <p className="font-hindi section-sub">{SITE.taglineHi}</p>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {WHY.map((item) => (
            <div
              key={item}
              className="surface-panel flex gap-3 p-4 text-sm font-medium leading-relaxed text-ink/80 hover:-translate-y-0.5"
            >
              <span className="mt-0.5 text-gold">★</span>
              {item}
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-line bg-secondary text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-14 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h2 className="font-heading text-2xl font-extrabold sm:text-3xl">
              Ready to talk property?
            </h2>
            <p className="mt-2 text-white/70">
              Call or WhatsApp — straight answers, local expertise.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href={`tel:${SITE.phone}`} className="btn-gold">
              Call {SITE.phoneDisplay}
            </a>
            <a href={SITE.whatsappUrl} target="_blank" rel="noreferrer" className="btn-ghost">
              WhatsApp
            </a>
            {user ? (
              <Link href="/dashboard" className="btn-ghost">
                Open dashboard
              </Link>
            ) : (
              <Link href="/register" className="btn-ghost">
                Create account
              </Link>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <h2 className="font-heading text-2xl font-extrabold text-ink">FAQ</h2>
        <div className="mt-6 space-y-3">
          {FAQS.map((faq) => (
            <details key={faq.q} className="surface-panel group p-4">
              <summary className="cursor-pointer list-none font-semibold text-ink">
                {faq.q}
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-muted">{faq.a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}

function ListingSection({
  title,
  subtitle,
  href,
  loading,
  items,
  listingType = "Buy",
}: {
  title: string;
  subtitle: string;
  href: string;
  loading: boolean;
  items: Property[];
  listingType?: "Buy" | "Rent" | "Featured";
}) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <div className="mb-7 flex items-end justify-between gap-4">
        <div>
          <p className="section-eyebrow">Listings</p>
          <h2 className="section-title">{title}</h2>
          <p className="section-sub">{subtitle}</p>
        </div>
        <Link
          href={href}
          className="shrink-0 rounded-md border border-line bg-white px-3.5 py-2 text-sm font-bold text-primary transition hover:border-primary/30 hover:bg-sand"
        >
          View all →
        </Link>
      </div>
      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="skeleton h-72" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="surface-panel px-6 py-12 text-center">
          <p className="font-semibold text-ink">No listings in this section yet</p>
          <p className="mt-2 text-sm text-muted">
            Check back soon, or browse all available properties.
          </p>
          <Link href="/buy" className="btn-primary mt-5 inline-flex">
            Browse Buy
          </Link>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((p) => (
            <PropertyCard key={p.id} property={p} listingType={listingType} />
          ))}
        </div>
      )}
    </section>
  );
}
