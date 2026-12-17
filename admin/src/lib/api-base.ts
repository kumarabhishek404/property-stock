const LOCAL_PORT = process.env.NEXT_PUBLIC_API_PORT || "3001";

function isLocalHostname(host: string): boolean {
  if (host === "localhost" || host === "127.0.0.1") return true;
  // Private LAN for device testing (phone / other machine on Wi‑Fi)
  if (/^192\.168\.\d{1,3}\.\d{1,3}$/.test(host)) return true;
  if (/^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(host)) return true;
  if (/^172\.(1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3}$/.test(host)) return true;
  return false;
}

/**
 * Local / LAN browser → Nest on same host:3001.
 * Deployed admin → NEXT_PUBLIC_API_URL or same-origin /backend/api proxy.
 */
export function getApiBaseUrl(): string {
  const deployed =
    process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "/backend/api";

  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    if (isLocalHostname(host)) {
      return `http://${host}:${LOCAL_PORT}/api`;
    }
    return deployed;
  }

  if (process.env.NODE_ENV !== "production") {
    return `http://127.0.0.1:${LOCAL_PORT}/api`;
  }

  return deployed;
}
