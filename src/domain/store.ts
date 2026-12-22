import {
  DEFAULT_PROJECT_FILTER_STATE,
  getActiveAIFilters,
  queryProjects,
  sanitizeFilterState,
} from "@/domain/query";
import { resolveProjectAIProfile } from "@/domain/schema";
import type {
  AICapabilityProfile,
  AICapabilityStatus,
  AIDistributionSummary,
  AILayer,
  AsyncStatus,
  CapabilityMatrixRow,
  DevOpsMaturityLevel,
  LayerMatchMode,
  Locale,
  PortfolioError,
  PortfolioState,
  Project,
  ProjectDomain,
  ProjectFilterState,
  ProjectSortBy,
  RoleAlignmentTag,
  SortDirection,
  StackLayer,
} from "@/domain/types";

export type PortfolioAction =
  | { readonly type: "LOAD_START" }
  | {
      readonly type: "LOAD_SUCCESS";
      readonly projects: readonly Project[];
      readonly fallbackUsed?: boolean;
      readonly syncedAt?: string | null;
      readonly error?: PortfolioError | null;
    }
  | {
      readonly type: "LOAD_ERROR";
      readonly error: PortfolioError;
      readonly fallbackProjects?: readonly Project[];
    }
  | { readonly type: "SET_LOCALE"; readonly locale: Locale }
  | { readonly type: "SET_QUERY"; readonly query: string }
  | { readonly type: "TOGGLE_LAYER"; readonly layer: StackLayer }
  | { readonly type: "SET_LAYER_MATCH_MODE"; readonly mode: LayerMatchMode }
  | { readonly type: "TOGGLE_DOMAIN"; readonly domain: ProjectDomain }
  | {
      readonly type: "SET_MIN_MATURITY";
      readonly maturity: DevOpsMaturityLevel | null;
    }
  | { readonly type: "TOGGLE_ROLE_TAG"; readonly tag: RoleAlignmentTag }
  | { readonly type: "TOGGLE_STACK_TERM"; readonly term: string }
  | { readonly type: "SET_FULLSTACK_API_ONLY"; readonly enabled: boolean }
  | { readonly type: "TOGGLE_AI_LAYER"; readonly layer: AILayer }
  | { readonly type: "TOGGLE_AI_STATUS"; readonly status: AICapabilityStatus }
  | { readonly type: "SET_HAS_RAG_ONLY"; readonly enabled: boolean }
  | { readonly type: "SET_HAS_GUARDRAILS_ONLY"; readonly enabled: boolean }
  | {
      readonly type: "SET_SORT";
      readonly sortBy: ProjectSortBy;
      readonly sortDirection?: SortDirection;
    }
  | {
      readonly type: "HYDRATE_FILTERS";
      readonly filters: Partial<ProjectFilterState>;
    }
  | { readonly type: "RESET_FILTERS" }
  | { readonly type: "SELECT_PROJECT"; readonly slug: string | null };

export type CreateInitialStateOptions = {
  readonly locale: Locale;
  readonly initialProjects?: readonly Project[];
  readonly initialFilters?: Partial<ProjectFilterState>;
  readonly initialStatus?: AsyncStatus;
  readonly selectedSlug?: string | null;
};

function toggleArrayItem<T extends string>(
  list: readonly T[],
  item: T,
): readonly T[] {
  return list.includes(item)
    ? list.filter((entry) => entry !== item)
    : [...list, item];
}

function toggleCaseInsensitiveItem(
  list: readonly string[],
  item: string,
): readonly string[] {
  const needle = item.trim().toLowerCase();
  if (!needle) return list;
  const exists = list.some((entry) => entry.toLowerCase() === needle);
  return exists
    ? list.filter((entry) => entry.toLowerCase() !== needle)
    : [...list, item.trim()];
}

function deriveStatus(
  currentStatus: AsyncStatus,
  filteredCount: number,
  hasError: boolean,
  hasProjects: boolean,
): AsyncStatus {
  if (currentStatus === "loading") return "loading";
  if (hasError && !hasProjects) return "error";
  if (currentStatus === "idle" && !hasProjects) return "idle";
  return filteredCount === 0 ? "empty" : "success";
}

function recompute(
  state: PortfolioState,
  overrides: {
    readonly allProjects?: readonly Project[];
    readonly filters?: ProjectFilterState;
    readonly locale?: Locale;
    readonly status?: AsyncStatus;
    readonly error?: PortfolioError | null;
    readonly fallbackUsed?: boolean;
    readonly lastSyncedAt?: string | null;
    readonly selectedSlug?: string | null;
  } = {},
): PortfolioState {
  const allProjects = overrides.allProjects ?? state.allProjects;
  const locale = overrides.locale ?? state.locale;
  const filters = sanitizeFilterState(overrides.filters ?? state.filters);
  const queryResult = queryProjects(allProjects, filters, locale);
  const error = overrides.error !== undefined ? overrides.error : state.error;
  const requestedStatus = overrides.status ?? state.status;
  const status = deriveStatus(
    requestedStatus,
    queryResult.items.length,
    Boolean(error),
    allProjects.length > 0,
  );

  const requestedSelected =
    overrides.selectedSlug !== undefined
      ? overrides.selectedSlug
      : state.selectedSlug;
  const selectedSlug =
    requestedSelected &&
    queryResult.items.some((project) => project.slug === requestedSelected)
      ? requestedSelected
      : null;

  return {
    status,
    locale,
    filters: queryResult.appliedFilters,
    allProjects,
    filteredProjects: queryResult.items,
    summary: queryResult.summary,
    selectedSlug,
    error,
    fallbackUsed:
      overrides.fallbackUsed !== undefined
        ? overrides.fallbackUsed
        : state.fallbackUsed,
    lastSyncedAt:
      overrides.lastSyncedAt !== undefined
        ? overrides.lastSyncedAt
        : state.lastSyncedAt,
  };
}

export function createInitialPortfolioState(
  options: CreateInitialStateOptions,
): PortfolioState {
  const allProjects = options.initialProjects ?? [];
  const filters = sanitizeFilterState({
    ...DEFAULT_PROJECT_FILTER_STATE,
    ...options.initialFilters,
  });
  const queryResult = queryProjects(allProjects, filters, options.locale);
  const initialStatus: AsyncStatus =
    options.initialStatus ??
    (allProjects.length === 0
      ? "idle"
      : queryResult.items.length === 0
        ? "empty"
        : "success");

  const selectedSlug =
    options.selectedSlug &&
    queryResult.items.some((project) => project.slug === options.selectedSlug)
      ? options.selectedSlug
      : null;

  return {
    status: initialStatus,
    locale: options.locale,
    filters: queryResult.appliedFilters,
    allProjects,
    filteredProjects: queryResult.items,
    summary: queryResult.summary,
    selectedSlug,
    error: null,
    fallbackUsed: false,
    lastSyncedAt: null,
  };
}

export function portfolioReducer(
  state: PortfolioState,
  action: PortfolioAction,
): PortfolioState {
  switch (action.type) {
    case "LOAD_START":
      return { ...state, status: "loading", error: null };

    case "LOAD_SUCCESS":
      return recompute(state, {
        allProjects: action.projects,
        status: action.projects.length === 0 ? "empty" : "success",
        error: action.error ?? null,
        fallbackUsed: action.fallbackUsed ?? false,
        lastSyncedAt: action.syncedAt ?? null,
      });

    case "LOAD_ERROR": {
      const hasFallback =
        Array.isArray(action.fallbackProjects) &&
        action.fallbackProjects.length > 0;
      const nextProjects = hasFallback
        ? action.fallbackProjects
        : state.allProjects;
      return recompute(state, {
        allProjects: nextProjects,
        status: nextProjects.length > 0 ? "success" : "error",
        error: action.error,
        fallbackUsed: hasFallback,
      });
    }

    case "SET_LOCALE":
      return recompute(state, { locale: action.locale });

    case "SET_QUERY":
      return recompute(state, {
        filters: { ...state.filters, query: action.query },
      });

    case "TOGGLE_LAYER":
      return recompute(state, {
        filters: {
          ...state.filters,
          layers: toggleArrayItem(state.filters.layers, action.layer),
        },
      });

    case "SET_LAYER_MATCH_MODE":
      return recompute(state, {
        filters: { ...state.filters, layerMatchMode: action.mode },
      });

    case "TOGGLE_DOMAIN":
      return recompute(state, {
        filters: {
          ...state.filters,
          domains: toggleArrayItem(state.filters.domains, action.domain),
        },
      });

    case "SET_MIN_MATURITY":
      return recompute(state, {
        filters: { ...state.filters, minMaturity: action.maturity },
      });

    case "TOGGLE_ROLE_TAG":
      return recompute(state, {
        filters: {
          ...state.filters,
          roleTags: toggleArrayItem(state.filters.roleTags, action.tag),
        },
      });

    case "TOGGLE_STACK_TERM":
      return recompute(state, {
        filters: {
          ...state.filters,
          stackTerms: toggleCaseInsensitiveItem(
            state.filters.stackTerms,
            action.term,
          ),
        },
      });

    case "SET_FULLSTACK_API_ONLY":
      return recompute(state, {
        filters: { ...state.filters, hasFullstackApiOnly: action.enabled },
      });

    case "TOGGLE_AI_LAYER":
      return recompute(state, {
        filters: {
          ...state.filters,
          aiLayers: toggleArrayItem(state.filters.aiLayers ?? [], action.layer),
        },
      });

    case "TOGGLE_AI_STATUS":
      return recompute(state, {
        filters: {
          ...state.filters,
          aiStatus: toggleArrayItem(
            state.filters.aiStatus ?? [],
            action.status,
          ),
        },
      });

    case "SET_HAS_RAG_ONLY":
      return recompute(state, {
        filters: { ...state.filters, hasRagOnly: action.enabled },
      });

    case "SET_HAS_GUARDRAILS_ONLY":
      return recompute(state, {
        filters: { ...state.filters, hasGuardrailsOnly: action.enabled },
      });

    case "SET_SORT":
      return recompute(state, {
        filters: {
          ...state.filters,
          sortBy: action.sortBy,
          sortDirection:
            action.sortDirection ??
            (action.sortBy === "title" ? "asc" : "desc"),
        },
      });

    case "HYDRATE_FILTERS":
      return recompute(state, {
        filters: sanitizeFilterState({
          ...DEFAULT_PROJECT_FILTER_STATE,
          ...action.filters,
        }),
      });

    case "RESET_FILTERS":
      return recompute(state, {
        filters: DEFAULT_PROJECT_FILTER_STATE,
      });

    case "SELECT_PROJECT":
      return recompute(state, { selectedSlug: action.slug });
  }
}

/* ------------------------------------------------------------- Selectors -- */

export function selectStatus(state: PortfolioState): AsyncStatus {
  return state.status;
}

export function selectVisibleProjects(
  state: PortfolioState,
): readonly Project[] {
  return state.filteredProjects;
}

export function selectFeaturedProject(state: PortfolioState): Project | null {
  return (
    state.filteredProjects.find((project) => project.featured) ??
    state.filteredProjects[0] ??
    null
  );
}

export function selectSelectedProject(state: PortfolioState): Project | null {
  if (!state.selectedSlug) return null;
  return (
    state.filteredProjects.find(
      (project) => project.slug === state.selectedSlug,
    ) ?? null
  );
}

export function selectActiveFilterCount(state: PortfolioState): number {
  const { filters } = state;
  const ai = getActiveAIFilters(filters);
  let count = 0;
  if (filters.query.trim().length > 0) count += 1;
  count += filters.layers.length;
  count += filters.domains.length;
  if (filters.minMaturity !== null) count += 1;
  count += filters.roleTags.length;
  count += filters.stackTerms.length;
  if (filters.hasFullstackApiOnly) count += 1;
  count += ai.aiLayers.length;
  count += ai.aiStatus.length;
  if (ai.hasRagOnly) count += 1;
  if (ai.hasGuardrailsOnly) count += 1;
  return count;
}

export function selectHasActiveFilters(state: PortfolioState): boolean {
  return selectActiveFilterCount(state) > 0;
}

export function selectLayerDistribution(
  state: PortfolioState,
): Readonly<Record<StackLayer, number>> {
  return state.summary.countByLayer;
}

export function selectCapabilityMatrix(
  state: PortfolioState,
): readonly CapabilityMatrixRow[] {
  return state.summary.capabilityMatrix;
}

export function selectAIDistribution(
  state: PortfolioState,
): AIDistributionSummary {
  return state.summary.aiSummary;
}

export function selectProjectsWithAI(
  state: PortfolioState,
  options: { readonly includePlanned?: boolean } = {},
): readonly Project[] {
  return state.filteredProjects.filter((project) => {
    const status = resolveProjectAIProfile(project).overallStatus;
    if (status === "verified" || status === "partial") return true;
    return options.includePlanned === true && status === "planned";
  });
}

export function selectProjectAIProfile(
  state: PortfolioState,
  slug: string,
): AICapabilityProfile | null {
  const project = state.allProjects.find((entry) => entry.slug === slug);
  if (!project) return null;
  return resolveProjectAIProfile(project);
}
