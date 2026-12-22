import { beforeEach, describe, expect, it, vi } from "vitest";

import { buildPortfolioManifest, projectsCatalog } from "@/data/projects";
import {
  clearPortfolioCache,
  loadPortfolioCatalog,
  PORTFOLIO_CACHE_KEY,
  type StorageLike,
} from "@/lib/portfolio-service";

function createMemoryStorage(): StorageLike & { store: Map<string, string> } {
  const store = new Map<string, string>();
  return {
    store,
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => {
      store.set(key, value);
    },
    removeItem: (key) => {
      store.delete(key);
    },
  };
}

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("portfolio-service cache and resilience", () => {
  beforeEach(() => {
    clearPortfolioCache();
  });

  it("fetches from endpoint, caches in memory and storage, and respects TTL", async () => {
    const manifest = buildPortfolioManifest();
    const storage = createMemoryStorage();
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValue(jsonResponse(manifest));
    let clock = 1_000_000;

    const first = await loadPortfolioCatalog({
      endpoint: "/data/portfolio.json",
      fetcher,
      storage,
      cacheTtlMs: 60_000,
      now: () => clock,
    });
    expect(first.source).toBe("network");
    expect(first.fallbackUsed).toBe(false);
    expect(first.projects).toHaveLength(5);
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(storage.store.has(PORTFOLIO_CACHE_KEY)).toBe(true);

    // Hit memory cache within TTL
    clock += 10_000;
    const second = await loadPortfolioCatalog({
      endpoint: "/data/portfolio.json",
      fetcher,
      storage,
      cacheTtlMs: 60_000,
      now: () => clock,
    });
    expect(second.source).toBe("memory-cache");
    expect(fetcher).toHaveBeenCalledTimes(1);

    // Clear only memory cache -> falls back to validated storage cache
    clearPortfolioCache();
    const fromStorage = await loadPortfolioCatalog({
      endpoint: "/data/portfolio.json",
      fetcher,
      storage,
      cacheTtlMs: 60_000,
      now: () => clock,
    });
    expect(fromStorage.source).toBe("storage-cache");
    expect(fetcher).toHaveBeenCalledTimes(1);

    // Advance past TTL -> re-fetches from network
    clock += 120_000;
    fetcher.mockResolvedValueOnce(jsonResponse(manifest));
    const refreshed = await loadPortfolioCatalog({
      endpoint: "/data/portfolio.json",
      fetcher,
      storage,
      cacheTtlMs: 60_000,
      now: () => clock,
    });
    expect(refreshed.source).toBe("network");
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it("falls back deterministically on HTTP error, invalid JSON, schema failure, and timeout", async () => {
    const httpError = await loadPortfolioCatalog({
      endpoint: "/err-http",
      storage: null,
      fetcher: vi.fn<typeof fetch>().mockResolvedValue(jsonResponse({}, 503)),
    });
    expect(httpError.source).toBe("fallback");
    expect(httpError.fallbackUsed).toBe(true);
    expect(httpError.error?.code).toBe("HTTP_ERROR");
    expect(httpError.projects).toEqual(projectsCatalog);

    const badJson = await loadPortfolioCatalog({
      endpoint: "/err-json",
      storage: null,
      fetcher: vi
        .fn<typeof fetch>()
        .mockResolvedValue(new Response("{broken-json", { status: 200 })),
    });
    expect(badJson.fallbackUsed).toBe(true);
    expect(badJson.error?.code).toBe("INVALID_JSON");
    expect(badJson.projects).toEqual(projectsCatalog);

    const badSchema = await loadPortfolioCatalog({
      endpoint: "/err-schema",
      storage: null,
      fetcher: vi
        .fn<typeof fetch>()
        .mockResolvedValue(jsonResponse({ projects: [{ slug: "invalid" }] })),
    });
    expect(badSchema.fallbackUsed).toBe(true);
    expect(badSchema.error?.code).toBe("SCHEMA_VALIDATION_FAILED");
    expect(badSchema.projects).toEqual(projectsCatalog);

    const abortErr = new Error("Aborted");
    abortErr.name = "AbortError";
    const timedOut = await loadPortfolioCatalog({
      endpoint: "/err-timeout",
      storage: null,
      fetcher: vi.fn<typeof fetch>().mockRejectedValue(abortErr),
    });
    expect(timedOut.fallbackUsed).toBe(true);
    expect(timedOut.error?.code).toBe("TIMEOUT");
    expect(timedOut.projects).toEqual(projectsCatalog);
  });

  it("tolerates throwing storage adapters (e.g. restricted private browsing)", async () => {
    const manifest = buildPortfolioManifest();
    const throwingStorage: StorageLike = {
      getItem: () => {
        throw new Error("SecurityError");
      },
      setItem: () => {
        throw new Error("QuotaExceededError");
      },
      removeItem: () => {
        throw new Error("SecurityError");
      },
    };

    const result = await loadPortfolioCatalog({
      endpoint: "/private-mode",
      storage: throwingStorage,
      fetcher: vi.fn<typeof fetch>().mockResolvedValue(jsonResponse(manifest)),
    });
    expect(result.source).toBe("network");
    expect(result.fallbackUsed).toBe(false);
    expect(result.projects).toHaveLength(5);
  });
});
