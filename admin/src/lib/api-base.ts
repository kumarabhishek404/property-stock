const LOCAL_API = "http://localhost:3001/api";

/**
 * Local browser (localhost) → local Nest API.
 * Deployed admin → NEXT_PUBLIC_API_URL or same-origin /backend/api proxy.
 */
export function getApiBaseUrl(): string {
  const deployed =
    process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "/backend/api";

  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    if (host === "localhost" || host === "127.0.0.1") {
      return LOCAL_API;
    }
    return deployed;
  }

  if (process.env.NODE_ENV !== "production") {
    return LOCAL_API;
  }

  return deployed;
}
