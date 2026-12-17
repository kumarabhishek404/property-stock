import ServicePage from "@/components/ServicePage";
import Link from "next/link";

export default function PropertyManagementPage() {
  return (
    <ServicePage
      eyebrow="Property Management (PMS)"
      title="Care, rentals & owner payouts"
      titleHi="आपकी प्रॉपर्टी की देखरेख और कमाई, JWB के साथ।"
      description="Vacant property monitoring, tenant acquisition, rent collection and monthly statements — percentage-based or fixed subscription models configured by admin."
      bullets={[
        "Vacant property & plot monitoring",
        "Periodic inspections with photo updates",
        "Tenant screening & rental agreements",
        "Rent collection and owner payouts",
        "Maintenance coordination",
        "Owner dashboard with monthly reports",
      ]}
      ctaHref="/contact?service=pms"
      ctaLabel="Enrol property in PMS"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="surface-panel p-5">
          <h3 className="font-heading text-lg font-bold">Property Care</h3>
          <p className="mt-2 text-sm text-muted">
            Inspections, cleaning coordination and condition reports for vacant
            assets.
          </p>
        </div>
        <div className="surface-panel p-5">
          <h3 className="font-heading text-lg font-bold">Rental Management</h3>
          <p className="mt-2 text-sm text-muted">
            Marketing, screening, collection and financial statements for owners.
          </p>
        </div>
      </div>
      <Link
        href="/property-security-system"
        className="mt-6 inline-flex text-sm font-semibold text-primary"
      >
        Also explore Property Security System (PSS) →
      </Link>
    </ServicePage>
  );
}
