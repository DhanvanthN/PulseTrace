/**
 * API origin for fetches.
 * - Empty string = same origin (nginx proxies /api/ in Docker Compose production).
 * - Absolute URL = split-origin SPA (e.g. separate Render static site + API).
 */
const SPLIT_ORIGIN_API_BY_APP: Record<string, string> = {
  "https://pulsetrace-1.onrender.com": "https://pulsetrace-dvri.onrender.com",
};

function resolveSplitOriginFallback(): string | null {
  if (typeof window === "undefined") {
    return null;
  }
  return SPLIT_ORIGIN_API_BY_APP[window.location.origin] ?? null;
}

export function resolveApiBaseUrl(): string {
  const fromEnv = import.meta.env.VITE_API_BASE_URL;
  if (fromEnv === "") {
    return "";
  }
  if (typeof fromEnv === "string" && fromEnv.trim().length > 0) {
    return fromEnv.replace(/\/$/, "");
  }
  if (import.meta.env.PROD) {
    const splitOrigin = resolveSplitOriginFallback();
    if (splitOrigin) {
      return splitOrigin;
    }
    return "";
  }
  return "http://localhost:8001";
}