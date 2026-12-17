import type { ReactNode } from "react";

type IconProps = {
  className?: string;
};

function Svg({
  children,
  className = "h-4 w-4",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      {children}
    </svg>
  );
}

export const NAV_ICONS = {
  overview: (p: IconProps) => (
    <Svg {...p}>
      <rect x="3" y="3" width="7" height="9" rx="1.5" />
      <rect x="14" y="3" width="7" height="5" rx="1.5" />
      <rect x="14" y="12" width="7" height="9" rx="1.5" />
      <rect x="3" y="16" width="7" height="5" rx="1.5" />
    </Svg>
  ),
  analytics: (p: IconProps) => (
    <Svg {...p}>
      <path d="M4 19V5" />
      <path d="M4 19h16" />
      <path d="M8 15v-4" />
      <path d="M12 15V8" />
      <path d="M16 15v-6" />
    </Svg>
  ),
  properties: (p: IconProps) => (
    <Svg {...p}>
      <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5Z" />
    </Svg>
  ),
  buy: (p: IconProps) => (
    <Svg {...p}>
      <circle cx="9" cy="19" r="1.4" />
      <circle cx="17" cy="19" r="1.4" />
      <path d="M3 4h2l2.2 11h10.3l2-8H7.2" />
    </Svg>
  ),
  sell: (p: IconProps) => (
    <Svg {...p}>
      <path d="M12 3v18" />
      <path d="M7 8h7.5a3 3 0 0 1 0 6H9a3 3 0 0 0 0 6h8" />
    </Svg>
  ),
  rent: (p: IconProps) => (
    <Svg {...p}>
      <path d="M8 21V10l4-3 4 3v11" />
      <path d="M10 21h4" />
      <path d="M10 14h4" />
    </Svg>
  ),
  approvals: (p: IconProps) => (
    <Svg {...p}>
      <path d="M9 11.5 11 14l4.5-5" />
      <path d="M7 4h7l3 3v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z" />
    </Svg>
  ),
  featured: (p: IconProps) => (
    <Svg {...p}>
      <path d="m12 3.5 2.2 4.5 5 .7-3.6 3.5.9 5L12 14.8 7.5 17.2l.9-5L4.8 8.7l5-.7L12 3.5Z" />
    </Svg>
  ),
  builders: (p: IconProps) => (
    <Svg {...p}>
      <path d="M4 20h16" />
      <path d="M6 20V9l5-4 5 4v11" />
      <path d="M10 20v-5h4v5" />
    </Svg>
  ),
  users: (p: IconProps) => (
    <Svg {...p}>
      <circle cx="9" cy="8" r="3" />
      <path d="M3.5 19a5.5 5.5 0 0 1 11 0" />
      <circle cx="17" cy="9" r="2.3" />
      <path d="M16 19a4.5 4.5 0 0 1 4.5-4" />
    </Svg>
  ),
  buyers: (p: IconProps) => (
    <Svg {...p}>
      <circle cx="12" cy="8" r="3.2" />
      <path d="M5 19a7 7 0 0 1 14 0" />
      <path d="M16.5 6.5 19 4" />
    </Svg>
  ),
  sellers: (p: IconProps) => (
    <Svg {...p}>
      <circle cx="12" cy="8" r="3.2" />
      <path d="M5 19a7 7 0 0 1 14 0" />
      <path d="M15 11h5" />
      <path d="M17.5 8.5v5" />
    </Svg>
  ),
  leads: (p: IconProps) => (
    <Svg {...p}>
      <path d="M12 3v4" />
      <path d="M8 7h8l1.5 3H6.5L8 7Z" />
      <path d="M9 10v8a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2v-8" />
    </Svg>
  ),
  contacts: (p: IconProps) => (
    <Svg {...p}>
      <rect x="5" y="3.5" width="14" height="17" rx="2" />
      <circle cx="12" cy="10" r="2.3" />
      <path d="M8.5 16.5a3.5 3.5 0 0 1 7 0" />
    </Svg>
  ),
  support: (p: IconProps) => (
    <Svg {...p}>
      <path d="M6 11a6 6 0 0 1 12 0v2a2 2 0 0 0 2 2h0a2 2 0 0 1-2 2h-2" />
      <path d="M6 13a2 2 0 0 1-2-2" />
      <path d="M10 19h4" />
    </Svg>
  ),
  construction: (p: IconProps) => (
    <Svg {...p}>
      <path d="M14 4h6v3l-4 2v3l4 2v3h-6" />
      <path d="M10 4H4v3l4 2v3L4 14v3h6" />
    </Svg>
  ),
  legal: (p: IconProps) => (
    <Svg {...p}>
      <path d="M12 3v18" />
      <path d="M5 8h14" />
      <path d="m7 8-3 7h6L7 8Z" />
      <path d="m17 8 3 7h-6l3-7Z" />
    </Svg>
  ),
  pms: (p: IconProps) => (
    <Svg {...p}>
      <path d="M4 20V9l8-5 8 5v11" />
      <path d="M9 20v-6h6v6" />
      <path d="M9 11h6" />
    </Svg>
  ),
  pss: (p: IconProps) => (
    <Svg {...p}>
      <path d="M12 3 5 6v5c0 4.5 3 7.8 7 9 4-1.2 7-4.5 7-9V6l-7-3Z" />
      <path d="m9.5 12 1.8 1.8L14.8 10" />
    </Svg>
  ),
  cctv: (p: IconProps) => (
    <Svg {...p}>
      <path d="M3 9.5 14 5v9L3 18.5v-9Z" />
      <path d="M14 9.5h4l3 2v3l-3 2h-4" />
      <circle cx="8.5" cy="12" r="1.4" />
    </Svg>
  ),
  associates: (p: IconProps) => (
    <Svg {...p}>
      <circle cx="8" cy="9" r="2.6" />
      <circle cx="16" cy="9" r="2.6" />
      <path d="M3.5 18a4.5 4.5 0 0 1 9 0" />
      <path d="M11.5 18a4.5 4.5 0 0 1 9 0" />
    </Svg>
  ),
  applications: (p: IconProps) => (
    <Svg {...p}>
      <path d="M8 7h8" />
      <path d="M8 11h8" />
      <path d="M8 15h5" />
      <path d="M6 3.5h9l3 3V20a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1Z" />
    </Svg>
  ),
  kyc: (p: IconProps) => (
    <Svg {...p}>
      <rect x="4" y="5" width="16" height="14" rx="2" />
      <circle cx="9" cy="12" r="2.2" />
      <path d="M13.5 10.5h4" />
      <path d="M13.5 13.5h3" />
    </Svg>
  ),
  employees: (p: IconProps) => (
    <Svg {...p}>
      <path d="M8 7h8v4H8z" />
      <path d="M10 11v2" />
      <path d="M14 11v2" />
      <path d="M6 15h12v5H6z" />
      <circle cx="12" cy="5" r="2" />
    </Svg>
  ),
  payments: (p: IconProps) => (
    <Svg {...p}>
      <rect x="3" y="6" width="18" height="12" rx="2" />
      <path d="M3 10h18" />
      <path d="M7 15h3" />
    </Svg>
  ),
  subscriptions: (p: IconProps) => (
    <Svg {...p}>
      <path d="M7 7h10v10H7z" />
      <path d="M9 3v4" />
      <path d="M15 3v4" />
      <path d="M9 17v4" />
      <path d="M15 17v4" />
    </Svg>
  ),
  reports: (p: IconProps) => (
    <Svg {...p}>
      <path d="M5 19V9" />
      <path d="M10 19V5" />
      <path d="M15 19v-7" />
      <path d="M20 19V8" />
    </Svg>
  ),
  cms: (p: IconProps) => (
    <Svg {...p}>
      <path d="M4 6h16v12H4z" />
      <path d="M8 10h8" />
      <path d="M8 14h5" />
    </Svg>
  ),
  notifications: (p: IconProps) => (
    <Svg {...p}>
      <path d="M7 9a5 5 0 0 1 10 0c0 4 1.5 5.5 1.5 5.5H5.5S7 13 7 9Z" />
      <path d="M10 18a2 2 0 0 0 4 0" />
    </Svg>
  ),
  audit: (p: IconProps) => (
    <Svg {...p}>
      <path d="M8 6h11" />
      <path d="M8 12h11" />
      <path d="M8 18h11" />
      <circle cx="5" cy="6" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="5" cy="12" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="5" cy="18" r="1.2" fill="currentColor" stroke="none" />
    </Svg>
  ),
  settings: (p: IconProps) => (
    <Svg {...p}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V20a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H4a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H10a1.7 1.7 0 0 0 1-1.5V4a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V10c.3.6.9 1 1.5 1H20a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" />
    </Svg>
  ),
  roles: (p: IconProps) => (
    <Svg {...p}>
      <path d="M7 11V8a5 5 0 0 1 10 0v3" />
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <circle cx="12" cy="15.5" r="1.3" />
    </Svg>
  ),
  plus: (p: IconProps) => (
    <Svg {...p}>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </Svg>
  ),
  logout: (p: IconProps) => (
    <Svg {...p}>
      <path d="M10 17H6a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1h4" />
      <path d="m14 15 3-3-3-3" />
      <path d="M17 12H10" />
    </Svg>
  ),
  panel: (p: IconProps) => (
    <Svg {...p}>
      <path d="M4 6h16" />
      <path d="M4 12h16" />
      <path d="M4 18h16" />
    </Svg>
  ),
} as const;

export type NavIconName = keyof typeof NAV_ICONS;

export function NavIcon({
  name,
  className,
}: {
  name: NavIconName;
  className?: string;
}) {
  const Icon = NAV_ICONS[name];
  return <Icon className={className} />;
}
