"use client";

import { FormEvent, Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import { SITE } from "@/lib/site";

function ContactForm() {
  const searchParams = useSearchParams();
  const service = searchParams.get("service") || "general";
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const data = new FormData(e.currentTarget);
    const payload = {
      name: String(data.get("name") || "").trim(),
      mobile: String(data.get("mobile") || "").trim(),
      email: String(data.get("email") || "").trim() || undefined,
      subject: String(data.get("subject") || "").trim() || undefined,
      message: String(data.get("message") || "").trim(),
      category: service,
    };

    try {
      await api("/contacts", {
        method: "POST",
        auth: false,
        body: payload,
      });
      setSent(true);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Could not submit. Please try WhatsApp.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-2">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
          Contact Us
        </p>
        <h1 className="mt-2 font-heading text-3xl font-extrabold text-ink">
          Talk to JWB
        </h1>
        <p className="mt-3 text-muted">
          Straight answers on buy, sell, rent, construction, legal, PMS and PSS.
        </p>
        <div className="mt-8 space-y-3 text-sm">
          <a href={`tel:${SITE.phone}`} className="block font-semibold text-primary">
            {SITE.phoneDisplay}
          </a>
          <a
            href={SITE.whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="block font-semibold text-primary"
          >
            WhatsApp
          </a>
          <a href={`mailto:${SITE.email}`} className="block text-ink">
            {SITE.email}
          </a>
          <p className="leading-relaxed text-muted">{SITE.office}</p>
        </div>
      </div>

      <form onSubmit={onSubmit} className="surface-panel p-6 sm:p-8">
        <p className="mb-4 text-xs font-semibold uppercase tracking-wide text-muted">
          Enquiry · {service}
        </p>
        {error ? <p className="mb-3 text-sm text-danger">{error}</p> : null}
        {sent ? (
          <div className="rounded-md border border-success/30 bg-success/5 p-4 text-sm text-ink">
            Request saved. Our team can see it in the JWB Admin Portal contacts
            queue. You can also reach us on WhatsApp anytime.
          </div>
        ) : (
          <>
            <label className="mb-4 block">
              <span className="label">Full name</span>
              <input name="name" required className="input-field" />
            </label>
            <label className="mb-4 block">
              <span className="label">Mobile</span>
              <input name="mobile" required className="input-field" inputMode="tel" />
            </label>
            <label className="mb-4 block">
              <span className="label">Email</span>
              <input name="email" type="email" className="input-field" />
            </label>
            <label className="mb-4 block">
              <span className="label">Subject</span>
              <input name="subject" className="input-field" />
            </label>
            <label className="mb-4 block">
              <span className="label">Message</span>
              <textarea name="message" required rows={4} className="input-field" />
            </label>
            <button type="submit" disabled={loading} className="btn-primary w-full sm:w-auto">
              {loading ? "Submitting…" : "Submit to JWB"}
            </button>
          </>
        )}
      </form>
    </div>
  );
}

export default function ContactPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[40vh] items-center justify-center">
          <div className="loader-ring" />
        </div>
      }
    >
      <ContactForm />
    </Suspense>
  );
}
