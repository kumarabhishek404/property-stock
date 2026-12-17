"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { SITE } from "@/lib/site";

const FEATURES = [
  "Residential plots, houses, flats, commercial & agricultural land",
  "Four-direction measurement system for irregular plots",
  "Multi-image & video upload with category tags",
  "Private document vault (registry never public)",
  "OTP-verified seller submission",
  "Admin approval workflow with status tracking",
] as const;

const STATUSES = [
  "Draft",
  "Submitted",
  "Under Review",
  "Changes Required",
  "Approved",
  "Published",
  "Sold",
] as const;

export default function SellPage() {
  const { user } = useAuth();
  const listHref = user ? "/dashboard/list-property" : "/login?next=/dashboard/list-property";

  return (
    <div className="bg-ivory">
      <section className="border-b border-line bg-[linear-gradient(160deg,#0b3524,#064a28)] text-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
            Sell Property
          </p>
          <h1 className="font-hindi mt-3 max-w-3xl text-3xl font-bold text-ivory sm:text-5xl">
            अपनी प्रॉपर्टी बेचें, JWB के साथ।
          </h1>
          <p className="mt-4 max-w-2xl text-white/75">
            Submit your property with accurate measurements, media and private
            documents. Our team reviews every listing before it goes live.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={listHref} className="btn-gold">
              Start listing
            </Link>
            <a href={SITE.whatsappUrl} target="_blank" rel="noreferrer" className="btn-ghost">
              Talk to JWB
            </a>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <h2 className="font-heading text-2xl font-extrabold text-ink">
          What you can submit
        </h2>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <li key={f} className="surface-panel p-4 text-sm text-ink/80">
              {f}
            </li>
          ))}
        </ul>

        <h2 className="mt-12 font-heading text-2xl font-extrabold text-ink">
          Listing statuses
        </h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {STATUSES.map((s) => (
            <span
              key={s}
              className="rounded-md border border-line bg-white px-3 py-1.5 text-xs font-semibold text-muted"
            >
              {s}
            </span>
          ))}
        </div>

        <div className="surface-panel mt-10 p-6 sm:p-8">
          <h3 className="font-heading text-xl font-bold text-ink">
            Four-direction measurements
          </h3>
          <p className="mt-2 text-sm text-muted">
            Capture East, West, North and South separately — because irregular
            plots are common across India. Units support feet, meter, sq.ft,
            sq.yd and locally configurable bigha rules.
          </p>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {["East", "West", "North", "South"].map((dir) => (
              <div key={dir} className="rounded-md border border-line bg-sand/60 p-4 text-center">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                  {dir}
                </p>
                <p className="mt-2 font-bold text-primary">— ft</p>
              </div>
            ))}
          </div>
          <Link href={listHref} className="btn-primary mt-6 inline-flex">
            {user ? "Continue to listing form" : "Login to list property"}
          </Link>
        </div>
      </section>
    </div>
  );
}
