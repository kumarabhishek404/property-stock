"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/lib/auth";
import { MORE_LINKS, NAV_LINKS, SITE } from "@/lib/site";

export default function Navbar() {
  const pathname = usePathname();
  const { user, logout, loading } = useAuth();
  const [open, setOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const moreRef = useRef<HTMLDivElement | null>(null);

  const primary = NAV_LINKS.slice(0, 5);
  const overflow = [...NAV_LINKS.slice(5), ...MORE_LINKS];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 6);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
    setMoreOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!moreOpen) return;
    const onClick = (e: MouseEvent) => {
      if (!moreRef.current?.contains(e.target as Node)) setMoreOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMoreOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [moreOpen]);

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-[background,box-shadow,border-color] duration-300 ${
        scrolled
          ? "border-line/90 bg-white/92 shadow-[0_14px_40px_-28px_rgba(11,53,36,0.55)] backdrop-blur-xl"
          : "border-transparent bg-ivory/80 backdrop-blur-md"
      }`}
    >
      <div className="mx-auto grid h-[4.5rem] max-w-7xl grid-cols-[auto_1fr_auto] items-center gap-4 px-4 sm:px-6">
        {/* Brand */}
        <Link href="/" className="group flex shrink-0 items-center gap-3">
          <span className="logo-mark !h-10 !w-10 !rounded-md !text-[0.7rem] transition duration-300 group-hover:scale-[1.04] group-hover:shadow-[0_12px_24px_-12px_rgba(6,74,40,0.75)]">
            JWB
          </span>
          <span className="hidden min-[400px]:block">
            <span className="block font-heading text-[1.15rem] font-extrabold leading-none tracking-tight text-primary">
              {SITE.brand}
            </span>
            <span className="mt-1 block text-[10px] font-semibold tracking-[0.06em] text-muted">
              Jameen Wale Bhaiya
            </span>
          </span>
        </Link>

        {/* Center nav */}
        <nav className="hidden justify-center lg:flex">
          <div className="inline-flex items-center gap-1 rounded-md border border-line/80 bg-white/70 p-1 shadow-[0_8px_24px_-20px_rgba(11,53,36,0.45)] backdrop-blur">
            {primary.map((link) => {
              const active =
                pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative inline-flex min-h-9 items-center justify-center rounded-md px-3.5 py-2 text-[0.84rem] font-semibold leading-none transition duration-200 ${
                    active
                      ? "bg-primary text-ivory shadow-[0_8px_18px_-10px_rgba(6,74,40,0.7)]"
                      : "text-ink/65 hover:bg-sand hover:text-ink"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}

            <div className="relative" ref={moreRef}>
              <button
                type="button"
                onClick={() => setMoreOpen((v) => !v)}
                aria-expanded={moreOpen}
                className={`inline-flex min-h-9 items-center justify-center gap-1.5 rounded-md px-3.5 py-2 text-[0.84rem] font-semibold leading-none transition duration-200 ${
                  moreOpen
                    ? "bg-sand text-ink"
                    : "text-ink/65 hover:bg-sand hover:text-ink"
                }`}
              >
                More
                <svg
                  className={`h-3.5 w-3.5 transition duration-200 ${moreOpen ? "rotate-180" : ""}`}
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  aria-hidden
                >
                  <path
                    fillRule="evenodd"
                    d="M5.23 7.21a.75.75 0 011.06.02L10 11.17l3.71-3.94a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>

              {moreOpen && (
                <div className="absolute left-1/2 top-[calc(100%+0.65rem)] z-50 w-64 -translate-x-1/2 overflow-hidden rounded-lg border border-line bg-white p-2 shadow-[0_28px_60px_-28px_rgba(11,53,36,0.55)] animate-fade-up">
                  <p className="px-3 pb-1.5 pt-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted">
                    Explore JWB
                  </p>
                  {overflow.map((link) => {
                    const active =
                      pathname === link.href ||
                      pathname.startsWith(`${link.href}/`);
                    return (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => setMoreOpen(false)}
                        className={`flex items-center justify-between rounded-md px-3 py-2.5 text-sm font-semibold transition ${
                          active
                            ? "bg-primary/8 text-primary"
                            : "text-ink/80 hover:bg-sand hover:text-primary"
                        }`}
                      >
                        {link.label}
                        <span className="text-xs text-muted">→</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </nav>

        {/* Actions */}
        <div className="hidden items-center gap-2.5 md:flex">
          <span className="hidden items-center gap-1.5 rounded-md bg-sand/80 px-3 py-1.5 text-xs font-bold text-muted xl:inline-flex">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-success" />
            {SITE.city}
          </span>

          <a
            href={SITE.whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-9 items-center justify-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-bold leading-none text-ivory shadow-[0_10px_24px_-12px_rgba(6,74,40,0.7)] transition hover:-translate-y-0.5 hover:bg-secondary"
          >
            <WhatsAppIcon />
            WhatsApp
          </a>

          {loading ? null : user ? (
            <div className="flex items-center gap-1 rounded-md border border-line bg-white p-1 pl-1.5 shadow-[0_8px_20px_-16px_rgba(11,53,36,0.5)]">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-md px-2.5 py-1.5 text-sm font-semibold text-ink transition hover:bg-sand"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-[11px] font-extrabold text-ivory">
                  {user.name.slice(0, 1).toUpperCase()}
                </span>
                <span className="hidden max-w-[6.5rem] truncate xl:inline">
                  {user.name.split(" ")[0]}
                </span>
              </Link>
              <button
                type="button"
                onClick={logout}
                className="rounded-md px-3 py-1.5 text-sm font-semibold text-muted transition hover:bg-sand hover:text-danger"
              >
                Sign out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <Link
                href="/login"
                className="inline-flex min-h-9 items-center justify-center rounded-md px-3.5 py-2 text-sm font-semibold leading-none text-ink/70 transition hover:bg-sand hover:text-ink"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="inline-flex min-h-9 items-center justify-center rounded-md bg-secondary px-4 py-2 text-sm font-bold leading-none text-ivory transition hover:-translate-y-0.5 hover:bg-primary"
              >
                Register
              </Link>
            </div>
          )}
        </div>

        <button
          type="button"
          className="ml-auto inline-flex h-11 w-11 items-center justify-center rounded-md border border-line bg-white text-ink shadow-sm transition hover:border-primary/30 lg:hidden"
          aria-label="Toggle menu"
          onClick={() => setOpen((v) => !v)}
        >
          <div className="space-y-1.5">
            <span
              className={`block h-0.5 w-5 rounded bg-ink transition ${open ? "translate-y-2 rotate-45" : ""}`}
            />
            <span
              className={`block h-0.5 w-5 rounded bg-ink transition ${open ? "opacity-0" : ""}`}
            />
            <span
              className={`block h-0.5 w-3.5 rounded bg-ink transition ${open ? "-translate-y-2 w-5 -rotate-45" : ""}`}
            />
          </div>
        </button>
      </div>

      {open && (
        <div className="max-h-[80vh] overflow-y-auto border-t border-line bg-white/98 px-4 py-4 animate-fade-up lg:hidden">
          <div className="mb-4 rounded-lg border border-line bg-sand/50 p-3">
            <p className="text-xs font-bold text-muted">{SITE.city} · Local support</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <a
                href={`tel:${SITE.phone}`}
                className="rounded-md bg-secondary py-3 text-center text-sm font-bold text-ivory"
              >
                Call now
              </a>
              <a
                href={SITE.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded-md bg-primary py-3 text-center text-sm font-bold text-ivory"
              >
                WhatsApp
              </a>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            {[...NAV_LINKS, ...MORE_LINKS].map((link) => {
              const active =
                pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-md px-3 py-3 text-sm font-semibold transition ${
                    active
                      ? "bg-primary/10 text-primary"
                      : "text-ink hover:bg-sand"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          <div className="mt-4 border-t border-line pt-3">
            {user ? (
              <div className="flex flex-col gap-1">
                <Link
                  href="/dashboard"
                  className="rounded-md px-3 py-3 text-sm font-semibold text-ink hover:bg-sand"
                >
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setOpen(false);
                  }}
                  className="rounded-md px-3 py-3 text-left text-sm font-semibold text-danger hover:bg-sand"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  className="rounded-md border border-line py-3 text-center text-sm font-bold text-ink"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="rounded-md bg-primary py-3 text-center text-sm font-bold text-ivory"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

function WhatsAppIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M20.5 3.5A11 11 0 0 0 3.3 17.8L2 22l4.3-1.2A11 11 0 1 0 20.5 3.5Zm-8.5 17a9 9 0 0 1-4.6-1.3l-.3-.2-2.6.7.7-2.5-.2-.3a9 9 0 1 1 7 3.6Zm5-6.7c-.3-.1-1.6-.8-1.8-.9s-.4-.1-.6.1-.7.9-.8 1-.3.2-.6.1a7.4 7.4 0 0 1-2.2-1.4 8.2 8.2 0 0 1-1.5-1.9c-.2-.3 0-.4.1-.6l.4-.5.3-.4c.1-.2 0-.3 0-.5l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3s-1 1-1 2.4 1 2.8 1.2 3a12.5 12.5 0 0 0 4.7 3.8c1.8.8 2.5.8 3 .7a2.5 2.5 0 0 0 1.7-1.2c.2-.4.2-.8.1-.9s-.2-.2-.5-.3Z" />
    </svg>
  );
}
