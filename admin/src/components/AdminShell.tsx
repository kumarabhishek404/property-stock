"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { useAuth } from "@/lib/auth";
import { NAV_GROUPS } from "@/lib/nav";
import { NavIcon } from "@/components/NavIcon";

function isActive(pathname: string, href: string, search: string) {
  const [pathOnly, query = ""] = href.split("?");
  if (pathOnly === "/") return pathname === "/" && !search;
  if (!(pathname === pathOnly || pathname.startsWith(`${pathOnly}/`))) {
    return false;
  }
  if (query) {
    const want = new URLSearchParams(query);
    const have = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
    for (const [key, value] of want.entries()) {
      if (have.get(key) !== value) return false;
    }
    return true;
  }
  if (pathOnly === "/properties") {
    const have = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
    return !have.has("featured") && !have.has("listingType") && !have.has("status");
  }
  return true;
}

function AdminShellInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams.toString() ? `?${searchParams.toString()}` : "";
  const router = useRouter();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [query, setQuery] = useState("");

  const handleLogout = () => {
    logout();
    router.replace("/login");
  };

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    if (/^\d{10}$/.test(q)) {
      router.push(`/users?q=${encodeURIComponent(q)}`);
      return;
    }
    router.push(`/properties?q=${encodeURIComponent(q)}`);
  };

  const initial = (user?.name || "A").slice(0, 1).toUpperCase();

  const Sidebar = (
    <aside
      className={`relative flex h-full flex-col bg-[linear-gradient(180deg,#0b3524_0%,#08301f_55%,#06281a_100%)] text-[#f7f8f2] transition-all duration-300 ${
        collapsed ? "w-[76px]" : "w-[288px]"
      }`}
    >
      <div
        className={`flex shrink-0 items-center gap-2 border-b border-white/10 py-4 ${
          collapsed ? "flex-col px-2" : "justify-between px-4"
        }`}
      >
        <Link
          href="/"
          className={`flex min-w-0 items-center gap-2.5 ${collapsed ? "justify-center" : ""}`}
          title="JWB Admin"
        >
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-gradient-to-br from-[#0a5c32] to-primary text-[11px] font-extrabold text-[#f7f8f2] shadow-lg shadow-black/20">
            JWB
          </span>
          {!collapsed ? (
            <span className="min-w-0">
              <span className="block truncate text-[0.95rem] font-extrabold tracking-tight">
                Admin Portal
              </span>
              <span className="mt-0.5 block truncate text-[10px] font-medium text-white/50">
                Jameen Wale Bhaiya
              </span>
            </span>
          ) : null}
        </Link>
        <button
          type="button"
          className="hidden rounded-lg p-1.5 text-white/55 hover:bg-white/10 hover:text-[#f7f8f2] lg:inline-flex"
          onClick={() => setCollapsed((v) => !v)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={collapsed ? "Expand" : "Collapse"}
        >
          <NavIcon name="panel" className="h-4 w-4" />
        </button>
      </div>

      <nav className="min-h-0 flex-1 overflow-y-auto px-2.5 py-3">
        {NAV_GROUPS.map((group) => (
          <div key={group.title} className="mb-4">
            {!collapsed ? (
              <p className="mb-2 px-2 text-[10px] font-extrabold uppercase tracking-[0.16em] text-white/35">
                {group.title}
              </p>
            ) : (
              <div className="mx-auto mb-2 h-px w-6 bg-white/10" aria-hidden />
            )}
            <div className="space-y-1">
              {group.items.map((item) => {
                const active = isActive(pathname, item.href, search);
                return (
                  <Link
                    key={`${group.title}-${item.href}`}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    title={item.label}
                    aria-label={item.label}
                    className={`admin-nav-item ${
                      active ? "admin-nav-item-active" : ""
                    } ${collapsed ? "admin-nav-item-collapsed" : ""}`}
                  >
                    <span
                      className={`inline-flex shrink-0 items-center justify-center ${
                        active ? "text-[#f7f8f2]" : "text-white/70"
                      }`}
                    >
                      <NavIcon name={item.icon} className="h-[1.05rem] w-[1.05rem]" />
                    </span>
                    {!collapsed ? (
                      <span className="min-w-0 truncate">{item.label}</span>
                    ) : null}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div
        className={`shrink-0 border-t border-white/10 ${
          collapsed ? "space-y-2 px-2 py-3" : "space-y-2 p-3"
        }`}
      >
        {!collapsed ? (
          <div className="mb-1 px-1">
            <p className="truncate text-sm font-medium text-[#f7f8f2]">{user?.name}</p>
            <p className="truncate text-xs text-white/45">{user?.email}</p>
          </div>
        ) : (
          <div
            className="mx-auto flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-xs font-extrabold text-[#f7f8f2]"
            title={user?.name || "Admin"}
          >
            {initial}
          </div>
        )}
        <Link
          href="/properties/new"
          onClick={() => setMobileOpen(false)}
          title="Add Property"
          aria-label="Add Property"
          className={`flex items-center justify-center gap-2 rounded-md bg-gold font-bold text-secondary transition hover:brightness-105 ${
            collapsed ? "h-10 w-full" : "px-3 py-2.5 text-sm"
          }`}
        >
          <NavIcon name="plus" className="h-4 w-4" />
          {!collapsed ? <span>Add Property</span> : null}
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          title="Sign out"
          aria-label="Sign out"
          className={`flex w-full items-center gap-2 rounded-md text-sm text-white/65 transition hover:bg-white/8 hover:text-[#f7f8f2] ${
            collapsed ? "h-10 justify-center" : "px-3 py-2 text-left"
          }`}
        >
          <NavIcon name="logout" className="h-4 w-4" />
          {!collapsed ? <span>Sign out</span> : null}
        </button>
      </div>
    </aside>
  );

  return (
    <div className="min-h-screen lg:flex">
      <div className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:shrink-0">
        {Sidebar}
      </div>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/40"
            aria-label="Close menu"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 h-full shadow-2xl">{Sidebar}</div>
        </div>
      ) : null}

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 border-b border-line/90 bg-white/90 px-4 py-3 shadow-[0_12px_36px_-28px_rgba(11,53,36,0.5)] backdrop-blur-xl sm:px-6">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              className="rounded-md border border-line bg-white px-3 py-2 text-sm font-bold lg:hidden"
              onClick={() => setMobileOpen(true)}
            >
              Menu
            </button>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-muted">
                JWB Command Centre
              </p>
              <p className="font-hindi truncate text-sm font-semibold text-primary">
                आपकी प्रॉपर्टी, हमारा प्रबंधन, आपका भरोसा।
              </p>
            </div>
            <form
              onSubmit={onSearch}
              className="flex w-full items-center gap-2 rounded-md border border-line bg-sand/40 p-1 sm:w-auto sm:min-w-[320px]"
            >
              <input
                className="field !border-0 !bg-transparent !py-2 !shadow-none focus:!transform-none focus:!shadow-none"
                placeholder="Search property, phone, user…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <button type="submit" className="btn-primary !rounded-md !px-4 !py-2">
                Search
              </button>
            </form>
            <div className="hidden items-center gap-2 md:flex">
              <Link
                href="/leads"
                className="inline-flex min-h-9 items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-bold leading-none text-[#f7f8f2] shadow-[0_10px_22px_-14px_rgba(6,74,40,0.7)] transition hover:bg-secondary"
              >
                Create Lead
              </Link>
              <Link href="/contacts" className="btn-ghost !min-h-9 !rounded-md !py-2 !leading-none">
                Contacts
              </Link>
            </div>
          </div>
        </header>
        <main className="animate-fade-up px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-bg" />}>
      <AdminShellInner>{children}</AdminShellInner>
    </Suspense>
  );
}
