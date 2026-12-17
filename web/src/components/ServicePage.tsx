import Link from "next/link";
import { SITE } from "@/lib/site";

type ServicePageProps = {
  eyebrow?: string;
  title: string;
  titleHi?: string;
  description: string;
  bullets?: string[];
  ctaHref?: string;
  ctaLabel?: string;
  children?: React.ReactNode;
};

export default function ServicePage({
  eyebrow = "JWB Services",
  title,
  titleHi,
  description,
  bullets = [],
  ctaHref = "/contact",
  ctaLabel = "Request a callback",
  children,
}: ServicePageProps) {
  return (
    <div className="bg-ivory">
      <section className="relative overflow-hidden border-b border-line bg-[linear-gradient(150deg,#0b3524_0%,#064a28_52%,#0b3524_100%)] text-ivory">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_20%,rgba(231,185,52,0.18),transparent_40%)]" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
          <p className="section-eyebrow !text-gold">{eyebrow}</p>
          <h1 className="mt-3 max-w-3xl font-heading text-3xl font-extrabold tracking-tight text-ivory sm:text-5xl">
            {title}
          </h1>
          {titleHi ? (
            <p className="font-hindi mt-4 max-w-2xl text-lg font-medium text-ivory/90 sm:text-xl">
              {titleHi}
            </p>
          ) : null}
          <p className="mt-4 max-w-2xl text-sm font-medium leading-relaxed text-ivory/75 sm:text-base">
            {description}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={ctaHref} className="btn-gold">
              {ctaLabel}
            </Link>
            <a href={SITE.whatsappUrl} target="_blank" rel="noreferrer" className="btn-ghost">
              WhatsApp us
            </a>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
        {bullets.length > 0 ? (
          <ul className="mb-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {bullets.map((item) => (
              <li
                key={item}
                className="surface-panel flex items-start gap-3 px-4 py-4 text-sm font-medium text-ink/80 hover:-translate-y-0.5"
              >
                <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-primary/10 text-xs font-extrabold text-primary">
                  ✓
                </span>
                {item}
              </li>
            ))}
          </ul>
        ) : null}
        {children}
      </section>
    </div>
  );
}
