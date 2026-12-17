import ServicePage from "@/components/ServicePage";

export default function PropertySecurityPage() {
  return (
    <ServicePage
      eyebrow="JWB – Property Security System"
      title="Protect vacant plots & homes"
      titleHi="PSS — निरीक्षण, बाउंड्री वॉल और CCTV मॉनिटरिंग"
      description="Configurable inspection plans starting around ₹500/month (admin-set, not hardcoded). GPS-verified visits, time-stamped photos, boundary wall quotes and CCTV installation requests."
      bullets={[
        "Weekly / fortnightly / monthly inspections",
        "GPS-verified visit reports",
        "Time-stamped photos & site videos",
        "Boundary wall construction (incl. 8ft+ where permitted)",
        "CCTV / DVR-NVR setup with remote access",
        "Owner dashboard for visit history",
      ]}
      ctaHref="/contact?service=pss"
      ctaLabel="Request PSS plan"
    />
  );
}
