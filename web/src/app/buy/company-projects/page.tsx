import Link from "next/link";
import ServicePage from "@/components/ServicePage";
import { SITE } from "@/lib/site";

export default function CompanyProjectsPage() {
  return (
    <ServicePage
      eyebrow="Buy · Builder Projects"
      title="Company & Builder Projects"
      titleHi="रजिस्टर्ड डेवलपर्स और कंपनी प्रोजेक्ट्स"
      description="Browse approved developer portfolios. Every company listing goes through admin verification before it appears publicly."
      bullets={[
        "Company profile with logo and description",
        "Project portfolio and locations",
        "Available units and price range",
        "Enquiry routing to JWB sales team",
        "Admin approval required before publish",
      ]}
      ctaHref="/contact"
      ctaLabel="Enquire about projects"
    >
      <div className="surface-panel px-6 py-12 text-center">
        <p className="font-heading text-xl font-bold text-ink">
          Builder directory is being seeded
        </p>
        <p className="mx-auto mt-2 max-w-lg text-sm text-muted">
          Approved developer profiles will appear here. Meanwhile, talk to our
          team for current Prayagraj projects.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <a href={SITE.whatsappUrl} target="_blank" rel="noreferrer" className="btn-primary">
            WhatsApp JWB
          </a>
          <Link href="/buy" className="rounded-md border border-line px-4 py-3 text-sm font-semibold">
            Browse all buy listings
          </Link>
        </div>
      </div>
    </ServicePage>
  );
}
