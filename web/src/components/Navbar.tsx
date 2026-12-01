"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/lib/auth";

const links = [
  { href: "/properties", label: "Plots & land" },
  { href: "/dashboard", label: "Portfolio" },
];

export default function Navbar() {
  const pathname = usePathname();
  const { user, logout, loading } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-cream/80 backdrop-blur-xl">
      <div className="mx-auto flex h-[4.25rem] max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="logo-mark">P</span>
          <span className="font-heading text-xl font-semibold tracking-tight text-ink">
            PropertyStock
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {links.map((link) => {
            const active = pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-full px-3.5 py-1.5 text-sm transition ${
                  active
                    ? "bg-forest/10 font-medium text-forest"
                    : "text-ink/65 hover:bg-sand hover:text-ink"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          {loading ? null : user ? (
            <>
              <Link
                href="/dashboard/list-property"
                className="rounded-full px-3 py-1.5 text-sm text-ink/65 transition hover:bg-sand hover:text-ink"
              >
                Request listing
              </Link>
              <div className="flex items-center gap-2 rounded-full border border-line bg-white/70 py-1 pl-1 pr-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-forest text-xs font-semibold text-cream">
                  {user.name.slice(0, 1).toUpperCase()}
                </span>
                <span className="max-w-[8rem] truncate text-sm text-ink/75">
                  {user.name.split(" ")[0]}
                </span>
              </div>
              <button
                type="button"
                onClick={logout}
                className="rounded-full border border-line bg-white/70 px-3.5 py-1.5 text-sm text-ink transition hover:border-forest hover:text-forest"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-full px-3.5 py-1.5 text-sm text-ink/70 transition hover:bg-sand hover:text-ink"
              >
                Sign in
              </Link>
              <Link href="/register" className="btn-primary !rounded-full !py-2 !text-sm">
                Get started
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-white/70 text-ink md:hidden"
          aria-label="Toggle menu"
          onClick={() => setOpen((v) => !v)}
        >
          <div className="space-y-1.5">
            <span className="block h-0.5 w-5 bg-ink" />
            <span className="block h-0.5 w-5 bg-ink" />
            <span className="block h-0.5 w-3.5 bg-ink" />
          </div>
        </button>
      </div>

      {open && (
        <div className="border-t border-line bg-cream/95 px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm text-ink hover:bg-sand"
              >
                {link.label}
              </Link>
            ))}
            {user ? (
              <>
                <Link
                  href="/dashboard/list-property"
                  onClick={() => setOpen(false)}
                  className="rounded-xl px-3 py-2.5 text-sm text-ink hover:bg-sand"
                >
                  Request listing
                </Link>
                <Link
                  href="/dashboard/my-listings"
                  onClick={() => setOpen(false)}
                  className="rounded-xl px-3 py-2.5 text-sm text-ink hover:bg-sand"
                >
                  My requests
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setOpen(false);
                  }}
                  className="rounded-xl px-3 py-2.5 text-left text-sm text-copper hover:bg-sand"
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="rounded-xl px-3 py-2.5 text-sm text-ink hover:bg-sand"
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  onClick={() => setOpen(false)}
                  className="rounded-xl px-3 py-2.5 text-sm font-medium text-forest hover:bg-sand"
                >
                  Get started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
