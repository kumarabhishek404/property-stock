import ServicePage from "@/components/ServicePage";

export default function LegalAdvisoryPage() {
  return (
    <ServicePage
      eyebrow="Legal Advisory"
      title="Property legal support"
      titleHi="प्रॉपर्टी से जुड़े कानूनी काम, सही सलाह और भरोसे के साथ।"
      description="Registration assistance, title search, mutation, rent agreements and dispute consultation — handled with restricted case access. Preliminary reviews are not certified title clearance."
      bullets={[
        "Sale deed / registry assistance",
        "Rent & lease agreements",
        "Title search & ownership verification",
        "Khasra / Khatauni & Dakhil Kharij support",
        "Power of attorney",
        "Inheritance / succession matters",
      ]}
      ctaHref="/contact?service=legal"
      ctaLabel="Book legal consultation"
    />
  );
}
