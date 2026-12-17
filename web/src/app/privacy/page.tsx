import { SITE } from "@/lib/site";

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 prose-sm">
      <h1 className="font-heading text-3xl font-extrabold text-ink">Privacy Policy</h1>
      <p className="mt-4 text-sm leading-relaxed text-muted">
        {SITE.brandFull} collects account, enquiry and listing information to
        operate the marketplace and related services. Property ownership
        documents, KYC and identity proofs are stored privately and are never
        exposed on public listing pages. Precise GPS coordinates are published
        only with owner consent and admin-configured visibility. Contact{" "}
        {SITE.email} for data requests.
      </p>
    </article>
  );
}
