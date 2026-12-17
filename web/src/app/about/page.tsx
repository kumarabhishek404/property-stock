import { SITE } from "@/lib/site";
import Link from "next/link";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
        About Us
      </p>
      <h1 className="mt-2 font-heading text-3xl font-extrabold text-ink sm:text-4xl">
        {SITE.brandFull}
      </h1>
      <p className="font-hindi mt-4 text-lg text-primary">{SITE.taglineHi}</p>
      <p className="mt-6 text-sm leading-relaxed text-muted sm:text-base">
        JWB is building a complete Indian real estate ecosystem — not just a
        listings board. Buyers, sellers, tenants, landlords, builders, lawyers,
        construction professionals, property managers, security teams and
        associates connect through one trusted platform, starting in{" "}
        {SITE.city}, {SITE.state}.
      </p>
      <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
        Brand promise: {SITE.promiseHi}
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/buy" className="btn-primary">
          Explore properties
        </Link>
        <Link href="/contact" className="rounded-md border border-line px-4 py-3 text-sm font-semibold">
          Contact us
        </Link>
      </div>
    </div>
  );
}
