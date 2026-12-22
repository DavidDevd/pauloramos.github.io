import { projectsCatalog } from "@/data/projects";
import {
  normalizeProjectCatalog,
  validateProjectCatalog,
  type PortfolioError,
  type Project,
} from "@/domain";
import { withBasePath } from "@/i18n/config";

export const PORTFOLIO_DATA_ENDPOINT = "/data/portfolio.json";
export const PORTFOLIO_CACHE_KEY = "portfolio-fullstack-devops-catalog:v1";
export const DEFAULT_CACHE_TTL_MS = 5 * 60 * 1000;
export const DEFAULT_FETCH_TIMEOUT_MS = 5_000;

export type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">;

type CacheEntry = {
  readonly projects: readonly Project[];
  readonly cachedAt: number;
  readonly syncedAt: string;
};

export type LoadCatalogOptions = {
  readonly endpoint?: string;
  readonly fetcher?: typeof fetch;
  readonly storage?: StorageLike | null;
  readonly cacheTtlMs?: number;
  readonly timeoutMs?: number;
  readonly forceRefresh?: boolean;
  readonly fallbackProjects?: readonly Project[];
  readonly now?: () => number;
};

export type LoadCatalogResult = {
  readonly projects: readonly Project[];
  readonly source: "memory-cache" | "storage-cache" | "network" | "fallback";
  readonly fallbackUsed: boolean;
  readonly syncedAt: string | null;
  readonly error: PortfolioError | null;
};

const memoryCache = new Map<string, CacheEntry>();

export function clearPortfolioCache(
  storage?: StorageLike | null,
  cacheKey: string = PORTFOLIO_CACHE_KEY,
): void {
  memoryCache.clear();
  if (!storage) return;
  try {
    storage.removeItem(cacheKey);
  } catch {
    // Ignore storage quota/security errors in restricted environments.
  }
}

function readStorageCache(
  storage: StorageLike | null | undefined,
  nowMs: number,
  ttlMs: number,
): CacheEntry | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(PORTFOLIO_CACHE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    const candidate = parsed as Record<string, unknown>;
    if (
      typeof candidate.cachedAt !== "number" ||
      typeof candidate.syncedAt !== "string" ||
      nowMs - candidate.cachedAt > ttlMs
    ) {
      return null;
    }
    const validation = validateProjectCatalog(candidate.projects);
    if (!validation.ok) return null;
    return {
      projects: validation.data,
      cachedAt: candidate.cachedAt,
      syncedAt: candidate.syncedAt,
    };
  } catch {
    return null;
  }
}

function writeStorageCache(
  storage: StorageLike | null | undefined,
  entry: CacheEntry,
): void {
  if (!storage) return;
  try {
    storage.setItem(PORTFOLIO_CACHE_KEY, JSON.stringify(entry));
  } catch {
    // Private browsing or quota exceeded must never break catalog loading.
  }
}

function extractProjectsPayload(payload: unknown): unknown {
  if (Array.isArray(payload)) return payload;
  if (
    payload &&
    typeof payload === "object" &&
    "projects" in payload &&
    Array.isArray((payload as { projects: unknown }).projects)
  ) {
    return (payload as { projects: unknown }).projects;
  }
  return null;
}

function resolveDefaultStorage(): StorageLike | null {
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

async function fetchWithTimeout(
  fetcher: typeof fetch,
  url: string,
  timeoutMs: number,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetcher(url, {
      method: "GET",
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Loads the validated project catalog with layered TTL cache (memory ->
 * sessionStorage -> static JSON endpoint) and deterministic fallback to the
 * bundled catalog if network, HTTP, JSON or schema checks fail.
 */
export async function loadPortfolioCatalog(
  options: LoadCatalogOptions = {},
): Promise<LoadCatalogResult> {
  const nowFn = options.now ?? (() => Date.now());
  const nowMs = nowFn();
  const ttlMs = options.cacheTtlMs ?? DEFAULT_CACHE_TTL_MS;
  const timeoutMs = options.timeoutMs ?? DEFAULT_FETCH_TIMEOUT_MS;
  const endpoint = options.endpoint ?? withBasePath(PORTFOLIO_DATA_ENDPOINT);
  const storage =
    options.storage !== undefined ? options.storage : resolveDefaultStorage();
  const fallback = options.fallbackProjects ?? projectsCatalog;

  if (!options.forceRefresh) {
    const inMemory = memoryCache.get(endpoint);
    if (inMemory && nowMs - inMemory.cachedAt <= ttlMs) {
      return {
        projects: inMemory.projects,
        source: "memory-cache",
        fallbackUsed: false,
        syncedAt: inMemory.syncedAt,
        error: null,
      };
    }

    const fromStorage = readStorageCache(storage, nowMs, ttlMs);
    if (fromStorage) {
      memoryCache.set(endpoint, fromStorage);
      return {
        projects: fromStorage.projects,
        source: "storage-cache",
        fallbackUsed: false,
        syncedAt: fromStorage.syncedAt,
        error: null,
      };
    }
  }

  const fetcher =
    options.fetcher ?? (typeof fetch === "function" ? fetch : undefined);

  if (!fetcher) {
    return {
      projects: fallback,
      source: "fallback",
      fallbackUsed: true,
      syncedAt: null,
      error: {
        code: "FETCH_FAILED",
        message:
          "Fetch API unavailable in current runtime; using bundled catalog.",
        recoverable: true,
      },
    };
  }

  try {
    const response = await fetchWithTimeout(fetcher, endpoint, timeoutMs);
    if (!response.ok) {
      return {
        projects: fallback,
        source: "fallback",
        fallbackUsed: true,
        syncedAt: null,
        error: {
          code: "HTTP_ERROR",
          message: `Failed to load catalog (${response.status}); using bundled fallback.`,
          recoverable: true,
        },
      };
    }

    let rawJson: unknown;
    try {
      rawJson = await response.json();
    } catch {
      return {
        projects: fallback,
        source: "fallback",
        fallbackUsed: true,
        syncedAt: null,
        error: {
          code: "INVALID_JSON",
          message:
            "Catalog endpoint returned invalid JSON; using bundled fallback.",
          recoverable: true,
        },
      };
    }

    const rawProjects = extractProjectsPayload(rawJson);
    const normalized = normalizeProjectCatalog(rawProjects, fallback);

    if (normalized.fallbackUsed || normalized.projects.length === 0) {
      return {
        projects: fallback,
        source: "fallback",
        fallbackUsed: true,
        syncedAt: null,
        error: {
          code: "SCHEMA_VALIDATION_FAILED",
          message:
            "Catalog payload failed domain schema validation; using bundled fallback.",
          recoverable: true,
        },
      };
    }

    const syncedAt = new Date(nowMs).toISOString();
    const entry: CacheEntry = {
      projects: normalized.projects,
      cachedAt: nowMs,
      syncedAt,
    };
    memoryCache.set(endpoint, entry);
    writeStorageCache(storage, entry);

    return {
      projects: normalized.projects,
      source: "network",
      fallbackUsed: false,
      syncedAt,
      error: null,
    };
  } catch (err) {
    const isAbort =
      err instanceof Error &&
      (err.name === "AbortError" ||
        err.message.toLowerCase().includes("abort"));
    return {
      projects: fallback,
      source: "fallback",
      fallbackUsed: true,
      syncedAt: null,
      error: {
        code: isAbort ? "TIMEOUT" : "FETCH_FAILED",
        message: isAbort
          ? "Catalog request timed out; using bundled fallback."
          : "Network request failed; using bundled fallback.",
        recoverable: true,
      },
    };
  }
}
