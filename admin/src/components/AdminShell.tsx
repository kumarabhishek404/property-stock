"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";

const NAV = [
  { href: "/", label: "Dashboard", icon: DashboardIcon },
  { href: "/properties", label: "Properties", icon: BuildingIcon },
  { href: "/listing-requests", label: "Listing requests", icon: RequestIcon },
  { href: "/users", label: "Users", icon: UsersIcon },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    router.replace("/login");
  };

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="relative overflow-hidden bg-ink text-cream lg:sticky lg:top-0 lg:h-screen">
        <div
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            background:
              "radial-gradient(circle at 20% 10%, rgba(31,138,122,0.45), transparent 45%), radial-gradient(circle at 90% 80%, rgba(196,132,74,0.25), transparent 40%)",
          }}
        />
        <div className="relative flex h-full flex-col px-5 py-6">
          <Link href="/" className="mb-10 block px-2">
            <p className="font-display text-2xl font-bold tracking-tight text-cream">
              PropertyStock
            </p>
            <p className="mt-1 text-xs uppercase tracking-[0.18em] text-cream/50">
              Admin Panel
            </p>
          </Link>

          <nav className="flex flex-1 flex-col gap-1">
            {NAV.map((item) => {
              const active = isActive(pathname, item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
                    active
                      ? "bg-cream/12 text-cream shadow-[inset_0_0_0_1px_rgba(250,247,242,0.12)]"
                      : "text-cream/65 hover:bg-cream/8 hover:text-cream"
                  }`}
                >
                  <Icon className={active ? "text-mint" : "text-cream/45 group-hover:text-cream/70"} />
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/properties/new"
              className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-mint px-3 py-2.5 text-sm font-semibold text-cream transition hover:bg-mint/90"
            >
              <PlusIcon />
              New property
            </Link>
          </nav>

          <div className="mt-8 border-t border-cream/10 pt-5">
            <div className="mb-3 px-2">
              <p className="truncate text-sm font-medium text-cream">
                {user?.name}
              </p>
              <p className="truncate text-xs text-cream/45">{user?.email}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full rounded-xl px-3 py-2 text-left text-sm text-cream/60 transition hover:bg-cream/8 hover:text-cream"
            >
              Sign out
            </button>
          </div>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-20 border-b border-line/80 bg-cream/80 px-4 py-3 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-ink/45">
                PropertyStock
              </p>
              <p className="font-display text-lg font-semibold text-ink">
                Operations
              </p>
            </div>
            <Link
              href="/properties/new"
              className="rounded-lg bg-forest px-3 py-2 text-sm font-medium text-cream transition hover:bg-ink lg:hidden"
            >
              Add property
            </Link>
          </div>
        </header>
        <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}

function DashboardIcon({ className = "" }: { className?: string }) {
  return (
    <svg className={`h-4 w-4 ${className}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="3" width="7" height="9" rx="1.5" />
      <rect x="14" y="3" width="7" height="5" rx="1.5" />
      <rect x="14" y="12" width="7" height="9" rx="1.5" />
      <rect x="3" y="16" width="7" height="5" rx="1.5" />
    </svg>
  );
}

function BuildingIcon({ className = "" }: { className?: string }) {
  return (
    <svg className={`h-4 w-4 ${className}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M4 20V8l8-4 8 4v12" />
      <path d="M9 20v-6h6v6" />
      <path d="M9 10h.01M15 10h.01M9 14h.01M15 14h.01" />
    </svg>
  );
}

function UsersIcon({ className = "" }: { className?: string }) {
  return (
    <svg className={`h-4 w-4 ${className}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="9" cy="8" r="3" />
      <path d="M3 19c0-3 2.5-5 6-5s6 2 6 5" />
      <circle cx="17" cy="9" r="2.5" />
      <path d="M21 19c0-2.2-1.5-3.8-3.8-4.4" />
    </svg>
  );
}

function RequestIcon({ className = "" }: { className?: string }) {
  return (
    <svg className={`h-4 w-4 ${className}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M8 6h13M8 12h13M8 18h13" />
      <path d="M3 6h.01M3 12h.01M3 18h.01" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}
