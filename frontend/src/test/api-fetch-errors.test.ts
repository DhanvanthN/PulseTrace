import { afterEach, describe, expect, it, vi } from "vitest";

import { fetchJson, ApiError } from "@/services/api";

describe("fetchJson error handling", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("rejects non-JSON success responses from misconfigured hosts", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response("", { status: 200, headers: { "Content-Type": "text/html" } })
    );

    await expect(fetchJson("/api/v1/auth/me")).rejects.toThrow(ApiError);
    await expect(fetchJson("/api/v1/auth/me")).rejects.toThrow(/VITE_API_BASE_URL/);
  });
});