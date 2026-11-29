import { resolveApiBaseUrl } from "@/config/api-base";
import { buildRequestHeaders } from "@/services/auth-headers";
import { clearToken } from "@/services/auth-session";

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly details?: unknown
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function fetchJson<T>(
  path: string,
  init?: RequestInit
): Promise<T> {
  const response = await fetch(`${resolveApiBaseUrl()}${path}`, {
    ...init,
    credentials: "include",
    headers: buildRequestHeaders(init?.headers, {
      Accept: "application/json",
      "Content-Type": "application/json",
    }),
  });

  const isFailedLoginAttempt =
    response.status === 401 &&
    path === "/api/v1/auth/login" &&
    (init?.method === undefined || init.method.toUpperCase() === "POST");

  if (response.status === 401 && !isFailedLoginAttempt) {
    clearToken();
    if (
      typeof window !== "undefined" &&
      import.meta.env.MODE !== "test"
    ) {
      const onAuthPage =
        window.location.pathname.startsWith("/login") ||
        window.location.pathname.startsWith("/register");
      if (!onAuthPage) {
        window.location.assign("/login?session=expired");
      }
    }
  }

  const contentType = response.headers.get("content-type") ?? "";
  const isHtmlResponse = contentType.includes("text/html");

  if (!response.ok) {
    let details: unknown;
    try {
      details = isHtmlResponse ? undefined : await response.json();
    } catch {
      details = undefined;
    }
    let message = `Request failed (${response.status})`;
    if (typeof details === "object" && details !== null && "detail" in details) {
      const detail = (details as { detail: unknown }).detail;
      if (typeof detail === "string") {
        message = detail;
      } else if (Array.isArray(detail) && detail.length > 0) {
        const first = detail[0] as { msg?: string };
        message = first.msg ?? message;
      }
    } else if (response.status === 0 || isHtmlResponse) {
      message =
        "Could not reach the API. Verify VITE_API_BASE_URL is set to your FastAPI backend for split-origin hosting.";
    }
    throw new ApiError(message, response.status, details);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  if (isHtmlResponse) {
    throw new ApiError(
      "Unexpected API response from this host. Configure VITE_API_BASE_URL to your FastAPI backend.",
      response.status
    );
  }

  try {
    return (await response.json()) as T;
  } catch {
    throw new ApiError("Invalid JSON response from API", response.status);
  }
}