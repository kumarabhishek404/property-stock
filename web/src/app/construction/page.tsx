import ServicePage from "@/components/ServicePage";
import Link from "next/link";

export default function ConstructionPage() {
  return (
    <ServicePage
      eyebrow="Construction Services"
      title="Build with JWB"
      titleHi="आपकी जमीन, आपका सपना, निर्माण की जिम्मेदारी JWB की।"
      description="From first-time home construction to commercial builds and boundary walls — submit an enquiry and our construction CRM assigns a manager."
      bullets={[
        "New house & duplex construction",
        "Renovation and multi-storey buildings",
        "Commercial shops and offices",
        "Boundary wall construction",
        "Architecture & structural consultation",
        "Site visit → estimate → proposal → tracking",
      ]}
      ctaHref="/contact?service=construction"
      ctaLabel="Start construction enquiry"
    >
      <div className="surface-panel p-6 sm:p-8">
        <h2 className="font-heading text-xl font-bold text-ink">
          Enquiry captures
        </h2>
        <p className="mt-2 text-sm text-muted">
          Customer details, land GPS, four-direction plot measurements, land
          photos, floors, rooms, budget and preferred start date — routed into
          Construction CRM for assignment and follow-up.
        </p>
        <Link href="/contact?service=construction" className="btn-primary mt-6 inline-flex">
          Open enquiry form
        </Link>
      </div>
    </ServicePage>
  );
}
