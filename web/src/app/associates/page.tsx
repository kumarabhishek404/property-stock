"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { Select } from "@/components/Select";
import ServicePage from "@/components/ServicePage";
import { SITE } from "@/lib/site";

const ROLE_OPTIONS = [
  "Real Estate Associate",
  "Property Sourcing Associate",
  "Sales Associate",
  "Legal Associate",
  "Construction Associate",
  "Property Management Associate",
  "Security Associate",
  "Digital Marketing Associate",
  "Referral Associate",
].map((role) => ({ value: role, label: role }));

export default function AssociatesPage() {
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [role, setRole] = useState(ROLE_OPTIONS[0].value);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name") || "").trim();
    const mobile = String(data.get("mobile") || "").trim();
    if (!name || mobile.length < 10) {
      setError("Please enter a valid name and mobile number.");
      return;
    }
    // Phase 1: capture intent via WhatsApp until payment + KYC APIs ship
    const role = String(data.get("role") || "");
    const city = String(data.get("city") || "");
    const text = encodeURIComponent(
      `JWB Associate Application\nName: ${name}\nMobile: ${mobile}\nRole: ${role}\nCity: ${city}\n(Application fee ₹49 — payment gateway in next phase)`,
    );
    window.open(`${SITE.whatsappUrl}?text=${text}`, "_blank");
    setSubmitted(true);
  }

  return (
    <ServicePage
      eyebrow="JWB Associate Network"
      title="Join the JWB network"
      titleHi="JWB के साथ जुड़ें और रियल एस्टेट नेटवर्क का हिस्सा बनें।"
      description="Apply from anywhere in India. Proposed application fee ₹49 does not guarantee selection, employment or earnings. KYC and commissions are admin-configured."
      bullets={ROLE_OPTIONS.map((option) => option.label)}
      ctaHref="#apply"
      ctaLabel="Apply now"
    >
      <div id="apply" className="surface-panel p-6 sm:p-8">
        <h2 className="font-heading text-xl font-bold text-ink">
          Associate application
        </h2>
        <p className="mt-2 text-sm text-muted">
          Phase 1 routes your application to our team on WhatsApp. Online ₹49
          payment, Application ID and KYC vault ship in Phase 4.
        </p>

        {submitted ? (
          <div className="mt-6 rounded-md border border-success/30 bg-success/5 p-4 text-sm text-ink">
            Application draft opened on WhatsApp. Our associate manager will
            follow up after review.
          </div>
        ) : (
          <form onSubmit={onSubmit} className="mt-6 grid gap-4 sm:grid-cols-2">
            <label className="block sm:col-span-1">
              <span className="label">Full name</span>
              <input name="name" required className="input-field" />
            </label>
            <label className="block">
              <span className="label">Mobile</span>
              <input name="mobile" required className="input-field" inputMode="tel" />
            </label>
            <label className="block">
              <span className="label">City</span>
              <input name="city" defaultValue="Prayagraj" className="input-field" />
            </label>
            <label className="block">
              <span className="label">Preferred role</span>
              <Select
                name="role"
                aria-label="Preferred role"
                value={role}
                onChange={setRole}
                options={ROLE_OPTIONS}
              />
            </label>
            {error ? (
              <p className="sm:col-span-2 text-sm text-danger">{error}</p>
            ) : null}
            <div className="sm:col-span-2 flex flex-wrap gap-3">
              <button type="submit" className="btn-primary">
                Submit application
              </button>
              <Link href="/contact" className="rounded-md border border-line px-4 py-3 text-sm font-semibold">
                Contact team
              </Link>
            </div>
          </form>
        )}
      </div>
    </ServicePage>
  );
}
