import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-line/80 bg-ink text-cream">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="logo-mark">P</span>
            <p className="font-heading text-xl font-semibold">PropertyStock</p>
          </div>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-cream/70">
            Fractional ownership for Indian plots and jameen. Invest what you can,
            earn proportional returns, and exit on your schedule.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-6 text-sm">
          <div className="space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-cream/45">
              Explore
            </p>
            <Link href="/properties" className="block text-cream/80 hover:text-cream">
              Properties
            </Link>
            <Link href="/dashboard" className="block text-cream/80 hover:text-cream">
              Portfolio
            </Link>
            <Link href="/register" className="block text-cream/80 hover:text-cream">
              Create account
            </Link>
          </div>
          <div className="space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-cream/45">
              Demo
            </p>
            <p className="text-cream/80">user@propertystock.com</p>
            <p className="text-cream/80">User@123</p>
            <Link href="/login" className="block font-medium text-mint hover:text-cream">
              Sign in as demo →
            </Link>
          </div>
        </div>
      </div>
      <div className="border-t border-cream/10">
        <p className="mx-auto max-w-6xl px-4 py-4 text-xs text-cream/45 sm:px-6">
          © {new Date().getFullYear()} PropertyStock. Investments carry market
          and liquidity risk.
        </p>
      </div>
    </footer>
  );
}
