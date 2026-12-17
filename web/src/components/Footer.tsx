import Link from "next/link";
import { SITE } from "@/lib/site";

const cols = [
  {
    title: "Property",
    links: [
      { href: "/buy", label: "Buy Property" },
      { href: "/sell", label: "Sell Property" },
      { href: "/rent", label: "Rent Property" },
      { href: "/buy/company-projects", label: "Company Projects" },
    ],
  },
  {
    title: "Services",
    links: [
      { href: "/construction", label: "Construction" },
      { href: "/legal-advisory", label: "Legal Advisory" },
      { href: "/property-management", label: "Property Management" },
      { href: "/property-security-system", label: "Property Security" },
    ],
  },
  {
    title: "Join JWB",
    links: [
      { href: "/associates", label: "Become an Associate" },
      { href: "/login", label: "Partner Login" },
      { href: "/about", label: "About Us" },
      { href: "/contact", label: "Contact" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-white/10 bg-secondary text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 md:grid-cols-[1.45fr_1fr_1fr_1fr_1.15fr]">
        <div>
          <div className="flex items-center gap-3">
            <span className="logo-mark">JWB</span>
            <div>
              <p className="font-heading text-lg font-extrabold tracking-tight">
                {SITE.brand}
              </p>
              <p className="text-xs font-medium text-white/55">Jameen Wale Bhaiya</p>
            </div>
          </div>
          <p className="font-hindi mt-5 text-[0.95rem] font-medium leading-relaxed text-gold">
            {SITE.taglineHi}
          </p>
          <p className="mt-3 max-w-sm text-sm font-medium leading-relaxed text-white/65">
            Prayagraj-first real estate ecosystem for buying, selling, renting,
            construction, legal support, property management and security.
          </p>
        </div>

        {cols.map((col) => (
          <div key={col.title} className="space-y-3 text-sm">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-white/40">
              {col.title}
            </p>
            {col.links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="block font-semibold text-white/75 transition hover:translate-x-0.5 hover:text-gold"
              >
                {link.label}
              </Link>
            ))}
          </div>
        ))}

        <div className="space-y-3 text-sm">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-white/40">
            Contact
          </p>
          <a href={`tel:${SITE.phone}`} className="block font-bold text-white hover:text-gold">
            {SITE.phoneDisplay}
          </a>
          <a
            href={SITE.whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="block font-semibold text-white/85 hover:text-gold"
          >
            WhatsApp
          </a>
          <a href={`mailto:${SITE.email}`} className="block font-medium text-white/75 hover:text-gold">
            {SITE.email}
          </a>
          <p className="leading-relaxed font-medium text-white/55">{SITE.office}</p>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-5 text-xs font-medium text-white/45 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            © {new Date().getFullYear()} {SITE.brandFull}. All rights reserved.
          </p>
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            <Link href="/privacy" className="hover:text-white">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-white">
              Terms
            </Link>
            <Link href="/refund-policy" className="hover:text-white">
              Refund Policy
            </Link>
            <Link href="/disclaimer" className="hover:text-white">
              Disclaimer
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
