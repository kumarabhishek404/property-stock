import type { NavIconName } from "@/components/NavIcon";

export type NavItem = {
  href: string;
  label: string;
  icon: NavIconName;
};

export type NavGroup = {
  title: string;
  items: NavItem[];
};

export const NAV_GROUPS: NavGroup[] = [
  {
    title: "Dashboard",
    items: [
      { href: "/", label: "Overview", icon: "overview" },
      { href: "/analytics", label: "Analytics", icon: "analytics" },
    ],
  },
  {
    title: "Property Management",
    items: [
      { href: "/properties", label: "All Properties", icon: "properties" },
      { href: "/properties?listingType=buy", label: "Buy Listings", icon: "buy" },
      { href: "/properties?listingType=sell", label: "Sell Listings", icon: "sell" },
      { href: "/properties?listingType=rent", label: "Rental Listings", icon: "rent" },
      { href: "/listing-requests", label: "Approvals", icon: "approvals" },
      { href: "/properties?featured=1", label: "Featured", icon: "featured" },
      { href: "/builders", label: "Builder Projects", icon: "builders" },
    ],
  },
  {
    title: "Customer Management",
    items: [
      { href: "/users", label: "All Users", icon: "users" },
      { href: "/buyers", label: "Buyers", icon: "buyers" },
      { href: "/sellers", label: "Sellers", icon: "sellers" },
    ],
  },
  {
    title: "CRM & Communication",
    items: [
      { href: "/leads", label: "Leads", icon: "leads" },
      { href: "/contacts", label: "Contacts", icon: "contacts" },
      { href: "/support", label: "Support Tickets", icon: "support" },
    ],
  },
  {
    title: "Business Services",
    items: [
      { href: "/construction", label: "Construction", icon: "construction" },
      { href: "/legal", label: "Legal Advisory", icon: "legal" },
      { href: "/pms", label: "PMS", icon: "pms" },
      { href: "/pss", label: "PSS", icon: "pss" },
      { href: "/cctv", label: "CCTV Management", icon: "cctv" },
    ],
  },
  {
    title: "Associate Network",
    items: [
      { href: "/associates", label: "Associates", icon: "associates" },
      { href: "/associates/applications", label: "Applications", icon: "applications" },
      { href: "/associates/kyc", label: "KYC Verification", icon: "kyc" },
    ],
  },
  {
    title: "Team & Finance",
    items: [
      { href: "/employees", label: "Employees", icon: "employees" },
      { href: "/payments", label: "Payments", icon: "payments" },
      { href: "/subscriptions", label: "Subscriptions", icon: "subscriptions" },
      { href: "/reports", label: "Reports", icon: "reports" },
    ],
  },
  {
    title: "Website & System",
    items: [
      { href: "/cms", label: "CMS / Content", icon: "cms" },
      { href: "/notifications", label: "Notifications", icon: "notifications" },
      { href: "/audit-logs", label: "Audit Logs", icon: "audit" },
      { href: "/settings", label: "Settings", icon: "settings" },
      { href: "/roles", label: "Roles & Permissions", icon: "roles" },
    ],
  },
];
