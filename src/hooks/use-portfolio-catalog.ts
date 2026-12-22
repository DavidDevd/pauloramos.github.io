"use client";

import { useCallback, useEffect, useMemo, useReducer } from "react";

import { projectsCatalog } from "@/data/projects";
import {
  createInitialPortfolioState,
  parseFiltersFromSearchParams,
  portfolioReducer,
  selectActiveFilterCount,
  selectAIDistribution,
  selectFeaturedProject,
  selectHasActiveFilters,
  selectProjectsWithAI,
  selectSelectedProject,
  serializeFiltersToSearchParams,
  type AICapabilityStatus,
  type AIDistributionSummary,
  type AILayer,
  type DevOpsMaturityLevel,
  type LayerMatchMode,
  type Locale,
  type PortfolioState,
  type Project,
  type ProjectDomain,
  type ProjectFilterState,
  type ProjectSortBy,
  type RoleAlignmentTag,
  type SortDirection,
  type StackLayer,
} from "@/domain";
import {
  loadPortfolioCatalog,
  type LoadCatalogOptions,
} from "@/lib/portfolio-service";

export type UsePortfolioCatalogOptions = {
  readonly locale: Locale;
  readonly initialProjects?: readonly Project[];
  readonly initialFilters?: Partial<ProjectFilterState>;
  /** When true, fetches /data/portfolio.json on mount with cache + fallback. */
  readonly hydrateFromEndpoint?: boolean;
  /** When true, reads initial filters from window.location.search on mount. */
  readonly syncWithUrl?: boolean;
  readonly loaderOptions?: Omit<LoadCatalogOptions, "forceRefresh">;
};

export type PortfolioCatalogActions = {
  readonly setQuery: (query: string) => void;
  readonly toggleLayer: (layer: StackLayer) => void;
  readonly setLayerMatchMode: (mode: LayerMatchMode) => void;
  readonly toggleDomain: (domain: ProjectDomain) => void;
  readonly setMinMaturity: (maturity: DevOpsMaturityLevel | null) => void;
  readonly toggleRoleTag: (tag: RoleAlignmentTag) => void;
  readonly toggleStackTerm: (term: string) => void;
  readonly setFullstackApiOnly: (enabled: boolean) => void;
  readonly toggleAILayer: (layer: AILayer) => void;
  readonly toggleAIStatus: (status: AICapabilityStatus) => void;
  readonly setHasRagOnly: (enabled: boolean) => void;
  readonly setHasGuardrailsOnly: (enabled: boolean) => void;
  readonly setSort: (
    sortBy: ProjectSortBy,
    sortDirection?: SortDirection,
  ) => void;
  readonly resetFilters: () => void;
  readonly selectProject: (slug: string | null) => void;
  readonly refresh: (forceRefresh?: boolean) => Promise<void>;
  readonly getShareableSearchParams: () => URLSearchParams;
};

export type UsePortfolioCatalogReturn = {
  readonly state: PortfolioState;
  readonly status: PortfolioState["status"];
  readonly projects: readonly Project[];
  readonly featuredProject: Project | null;
  readonly selectedProject: Project | null;
  readonly summary: PortfolioState["summary"];
  readonly aiDistribution: AIDistributionSummary;
  readonly projectsWithAI: readonly Project[];
  readonly activeFilterCount: number;
  readonly hasActiveFilters: boolean;
  readonly error: PortfolioState["error"];
  readonly fallbackUsed: boolean;
  readonly actions: PortfolioCatalogActions;
};

/**
 * Headless React adapter over the pure portfolio reducer and resilient fetch
 * service. Designed for Codex UI components to consume without embedding any
 * filtering, sorting, caching or validation logic in JSX.
 */
export function usePortfolioCatalog(
  options: UsePortfolioCatalogOptions,
): UsePortfolioCatalogReturn {
  const {
    locale,
    initialProjects = projectsCatalog,
    initialFilters,
    hydrateFromEndpoint = false,
    syncWithUrl = false,
    loaderOptions,
  } = options;

  const [state, dispatch] = useReducer(
    portfolioReducer,
    { locale, initialProjects, initialFilters },
    (init) =>
      createInitialPortfolioState({
        locale: init.locale,
        initialProjects: init.initialProjects,
        initialFilters: init.initialFilters,
      }),
  );

  useEffect(() => {
    dispatch({ type: "SET_LOCALE", locale });
  }, [locale]);

  useEffect(() => {
    if (!syncWithUrl || typeof window === "undefined") return;
    const parsed = parseFiltersFromSearchParams(window.location.search);
    dispatch({ type: "HYDRATE_FILTERS", filters: parsed });
  }, [syncWithUrl]);

  const refresh = useCallback(
    async (forceRefresh = false) => {
      dispatch({ type: "LOAD_START" });
      const result = await loadPortfolioCatalog({
        ...loaderOptions,
        forceRefresh,
        fallbackProjects: initialProjects,
      });

      if (result.error && result.projects.length === 0) {
        dispatch({ type: "LOAD_ERROR", error: result.error });
        return;
      }

      dispatch({
        type: "LOAD_SUCCESS",
        projects: result.projects,
        fallbackUsed: result.fallbackUsed,
        syncedAt: result.syncedAt,
        error: result.error,
      });
    },
    [initialProjects, loaderOptions],
  );

  useEffect(() => {
    if (!hydrateFromEndpoint) return;
    void refresh(false);
  }, [hydrateFromEndpoint, refresh]);

  const actions = useMemo<PortfolioCatalogActions>(
    () => ({
      setQuery: (query) => dispatch({ type: "SET_QUERY", query }),
      toggleLayer: (layer) => dispatch({ type: "TOGGLE_LAYER", layer }),
      setLayerMatchMode: (mode) =>
        dispatch({ type: "SET_LAYER_MATCH_MODE", mode }),
      toggleDomain: (domain) => dispatch({ type: "TOGGLE_DOMAIN", domain }),
      setMinMaturity: (maturity) =>
        dispatch({ type: "SET_MIN_MATURITY", maturity }),
      toggleRoleTag: (tag) => dispatch({ type: "TOGGLE_ROLE_TAG", tag }),
      toggleStackTerm: (term) => dispatch({ type: "TOGGLE_STACK_TERM", term }),
      setFullstackApiOnly: (enabled) =>
        dispatch({ type: "SET_FULLSTACK_API_ONLY", enabled }),
      toggleAILayer: (layer) => dispatch({ type: "TOGGLE_AI_LAYER", layer }),
      toggleAIStatus: (status) =>
        dispatch({ type: "TOGGLE_AI_STATUS", status }),
      setHasRagOnly: (enabled) =>
        dispatch({ type: "SET_HAS_RAG_ONLY", enabled }),
      setHasGuardrailsOnly: (enabled) =>
        dispatch({ type: "SET_HAS_GUARDRAILS_ONLY", enabled }),
      setSort: (sortBy, sortDirection) =>
        dispatch({ type: "SET_SORT", sortBy, sortDirection }),
      resetFilters: () => dispatch({ type: "RESET_FILTERS" }),
      selectProject: (slug) => dispatch({ type: "SELECT_PROJECT", slug }),
      refresh,
      getShareableSearchParams: () =>
        serializeFiltersToSearchParams(state.filters),
    }),
    [refresh, state.filters],
  );

  return {
    state,
    status: state.status,
    projects: state.filteredProjects,
    featuredProject: selectFeaturedProject(state),
    selectedProject: selectSelectedProject(state),
    summary: state.summary,
    aiDistribution: selectAIDistribution(state),
    projectsWithAI: selectProjectsWithAI(state),
    activeFilterCount: selectActiveFilterCount(state),
    hasActiveFilters: selectHasActiveFilters(state),
    error: state.error,
    fallbackUsed: state.fallbackUsed,
    actions,
  };
}
