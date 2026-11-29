import { describe, expect, it } from "vitest";

import { resolveApiBaseUrl } from "@/config/api-base";

describe("resolveApiBaseUrl", () => {
  it("uses local API origin in test mode when unset", () => {
    expect(import.meta.env.MODE).toBe("test");
    expect(resolveApiBaseUrl()).toBe("http://localhost:8001");
  });

  it("returns empty string when VITE_API_BASE_URL is explicitly empty", () => {
    const prev = import.meta.env.VITE_API_BASE_URL;
    try {
      (import.meta.env as { VITE_API_BASE_URL: string }).VITE_API_BASE_URL = "";
      expect(resolveApiBaseUrl()).toBe("");
    } finally {
      (import.meta.env as { VITE_API_BASE_URL: string }).VITE_API_BASE_URL = prev;
    }
  });

  it("strips trailing slash from configured API base", () => {
    const prev = import.meta.env.VITE_API_BASE_URL;
    try {
      (import.meta.env as { VITE_API_BASE_URL: string }).VITE_API_BASE_URL =
        "https://api.example.com/";
      expect(resolveApiBaseUrl()).toBe("https://api.example.com");
    } finally {
      (import.meta.env as { VITE_API_BASE_URL: string }).VITE_API_BASE_URL = prev;
    }
  });
});