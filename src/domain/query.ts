import {
  isAICapabilityStatus,
  isAILayer,
  isDevOpsMaturityLevel,
  isProjectDomain,
  isRoleAlignmentTag,
  isStackLayer,
  resolveProjectAIProfile,
} from "@/domain/schema";
import {
  AI_CAPABILITY_STATUSES,
  AI_CAPABILITY_STATUS_RANK,
  AI_LAYERS,
  AI_PROJECT_SORT_OPTIONS,
  DEVOPS_MATURITY_LEVELS,
  DEVOPS_MATURITY_RANK,
  PROJECT_DOMAINS,
  STACK_LAYERS,
  type AICapabilityStatus,
  type AIDistributionSummary,
  type AILayer,
  type CapabilityMatrixRow,
  type DevOpsMaturityLevel,
  type LayerMatchMode,
  type Locale,
  type PortfolioSummary,
  type Project,
  type ProjectDomain,
  type ProjectFilterState,
  type ProjectQueryResult,
  type ProjectSortBy,
  type RoleAlignmentTag,
  type SortDirection,
  type StackLayer,
} from "@/domain/types";

export const DEFAULT_PROJECT_FILTER_STATE: ProjectFilterState = {
  query: "",
  layers: [],
  layerMatchMode: "any",
  domains: [],
  minMaturity: null,
  roleTags: [],
  stackTerms: [],
  hasFullstackApiOnly: false,
  sortBy: "relevance",
  sortDirection: "desc",
};

function isSortBy(value: unknown): value is ProjectSortBy {
  return (
    typeof value === "string" &&
    (AI_PROJECT_SORT_OPTIONS as readonly string[]).includes(value)
  );
}

export function getActiveAIFilters(filters: ProjectFilterState): {
  readonly aiLayers: readonly AILayer[];
  readonly aiStatus: readonly AICapabilityStatus[];
  readonly hasRagOnly: boolean;
  readonly hasGuardrailsOnly: boolean;
} {
  return {
    aiLayers: filters.aiLayers ?? [],
    aiStatus: filters.aiStatus ?? [],
    hasRagOnly: filters.hasRagOnly === true,
    hasGuardrailsOnly: filters.hasGuardrailsOnly === true,
  };
}

function isSortDirection(value: unknown): value is SortDirection {
  return value === "asc" || value === "desc";
}

function isLayerMatchMode(value: unknown): value is LayerMatchMode {
  return value === "any" || value === "all";
}

function dedupeStrings(values: readonly string[]): readonly string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of values) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(trimmed);
  }
  return result;
}

/**
 * Deterministic accent-folded, lowercased text normalization so Portuguese and
 * English search queries behave identically across runtimes.
 */
export function normalizeSearchText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export function createDefaultFilterState(
  overrides: Partial<ProjectFilterState> = {},
): ProjectFilterState {
  return sanitizeFilterState({
    ...DEFAULT_PROJECT_FILTER_STATE,
    ...overrides,
  });
}

/**
 * Coerces untrusted partial/URL/persisted filter input into a valid,
 * deduplicated ProjectFilterState with deterministic defaults.
 */
export function sanitizeFilterState(input: unknown): ProjectFilterState {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return DEFAULT_PROJECT_FILTER_STATE;
  }

  const raw = input as Record<string, unknown>;
  const query = typeof raw.query === "string" ? raw.query.trim() : "";

  const layers: StackLayer[] = Array.isArray(raw.layers)
    ? Array.from(new Set(raw.layers.filter(isStackLayer)))
    : [];

  const layerMatchMode: LayerMatchMode = isLayerMatchMode(raw.layerMatchMode)
    ? raw.layerMatchMode
    : DEFAULT_PROJECT_FILTER_STATE.layerMatchMode;

  const domains: ProjectDomain[] = Array.isArray(raw.domains)
    ? Array.from(new Set(raw.domains.filter(isProjectDomain)))
    : [];

  const minMaturity: DevOpsMaturityLevel | null = isDevOpsMaturityLevel(
    raw.minMaturity,
  )
    ? raw.minMaturity
    : null;

  const roleTags: RoleAlignmentTag[] = Array.isArray(raw.roleTags)
    ? Array.from(new Set(raw.roleTags.filter(isRoleAlignmentTag)))
    : [];

  const stackTerms = Array.isArray(raw.stackTerms)
    ? dedupeStrings(
        raw.stackTerms.filter(
          (item): item is string => typeof item === "string",
        ),
      )
    : [];

  const hasFullstackApiOnly = raw.hasFullstackApiOnly === true;

  const aiLayers: AILayer[] = Array.isArray(raw.aiLayers)
    ? Array.from(new Set(raw.aiLayers.filter(isAILayer)))
    : [];

  const aiStatus: AICapabilityStatus[] = Array.isArray(raw.aiStatus)
    ? Array.from(new Set(raw.aiStatus.filter(isAICapabilityStatus)))
    : [];

  const hasRagOnly = raw.hasRagOnly === true;
  const hasGuardrailsOnly = raw.hasGuardrailsOnly === true;

  const sortBy: ProjectSortBy = isSortBy(raw.sortBy)
    ? raw.sortBy
    : DEFAULT_PROJECT_FILTER_STATE.sortBy;

  const sortDirection: SortDirection = isSortDirection(raw.sortDirection)
    ? raw.sortDirection
    : sortBy === "title"
      ? "asc"
      : "desc";

  return {
    query,
    layers,
    layerMatchMode,
    domains,
    minMaturity,
    roleTags,
    stackTerms,
    hasFullstackApiOnly,
    ...(aiLayers.length > 0 ? { aiLayers } : {}),
    ...(aiStatus.length > 0 ? { aiStatus } : {}),
    ...(hasRagOnly ? { hasRagOnly: true } : {}),
    ...(hasGuardrailsOnly ? { hasGuardrailsOnly: true } : {}),
    sortBy,
    sortDirection,
  };
}

function buildSearchCorpus(project: Project, locale: Locale): string {
  const parts: string[] = [
    project.slug,
    project.shortTitle,
    project.title[locale],
    project.summary[locale],
    project.problem[locale],
    project.proves[locale],
    project.domain,
    project.devops.maturity,
    project.fullstack.architecturePattern[locale],
    ...project.stackLayers,
    ...project.roleTags,
    ...project.stack,
    ...project.fullstack.languages,
    ...project.fullstack.frameworks,
    ...project.fullstack.apis,
    ...project.fullstack.databases,
    ...project.fullstack.auth,
    ...project.fullstack.stateManagement,
    ...project.fullstack.automatedTests,
    ...project.devops.ciCd,
    ...project.devops.iac,
    ...project.devops.containersAndOrchestration,
    ...project.devops.authAndIdentity,
    ...project.devops.observability,
    ...project.devops.securityAndSupplyChain,
    ...project.devops.networking,
    ...project.tradeoffs.flatMap((tradeoff) => [
      tradeoff.title[locale],
      tradeoff.impact[locale],
      tradeoff.mitigation[locale],
    ]),
  ];

  if (project.aiMetadata && project.aiMetadata.overallStatus !== "none") {
    const ai = project.aiMetadata;
    parts.push(
      ai.overallStatus,
      ai.summary[locale],
      ...ai.activeLayers,
      ...ai.agents.orchestrationPatterns,
      ...ai.agents.toolsAndMcp,
      ...ai.agents.memoryStrategy,
      ...ai.agents.humanInTheLoop,
      ...ai.agents.failureAndRetryControls,
      ...ai.rag.chunkingStrategy,
      ...ai.rag.retrievalStrategy,
      ...ai.rag.sources,
      ...ai.rag.embeddingsAndIndexes,
      ...ai.rag.citations,
      ...ai.rag.freshnessPolicy,
      ...ai.evaluations.suitesAndDatasets,
      ...ai.evaluations.ciRegressionGates,
      ...ai.evaluations.verifiedMetrics.map((metric) => metric.label[locale]),
      ...ai.guardrails.inputOutputValidation,
      ...ai.guardrails.piiAndSecretsControls,
      ...ai.guardrails.promptInjectionDefenses,
      ...ai.guardrails.costAndTokenLimits,
      ...ai.guardrails.deterministicFallback,
      ...ai.llmops.tracingAndObservability,
      ...ai.llmops.promptAndModelVersioning,
      ...ai.llmops.rollbackStrategy,
    );
  }

  return normalizeSearchText(parts.join(" "));
}

function projectHasStackTerm(project: Project, term: string): boolean {
  const needle = normalizeSearchText(term);
  if (!needle) return true;

  const haystack = [
    ...project.stack,
    ...project.fullstack.languages,
    ...project.fullstack.frameworks,
    ...project.fullstack.databases,
    ...project.devops.ciCd,
    ...project.devops.iac,
    ...project.devops.containersAndOrchestration,
    ...project.devops.observability,
    ...project.devops.securityAndSupplyChain,
    ...project.devops.networking,
  ];

  return haystack.some((item) => normalizeSearchText(item).includes(needle));
}

/**
 * Deterministic numeric score representing a project's AI / LLMOps capability
 * maturity. Higher scores indicate verified/active AI pillars and verified
 * evaluation metrics; projects without AI score 0.
 */
export function computeAIMaturityScore(project: Project): number {
  const profile = resolveProjectAIProfile(project);
  if (profile.overallStatus === "none") return 0;

  let score = AI_CAPABILITY_STATUS_RANK[profile.overallStatus] * 100;
  for (const layer of AI_LAYERS) {
    score += AI_CAPABILITY_STATUS_RANK[profile[layer].status] * 10;
  }
  score += profile.activeLayers.length * 2;
  score += profile.evaluations.verifiedMetrics.filter(
    (metric) => metric.status === "verified",
  ).length;
  return score;
}

export function filterProjects(
  projects: readonly Project[],
  filters: ProjectFilterState,
  locale: Locale,
): readonly Project[] {
  const clean = sanitizeFilterState(filters);
  const aiFilters = getActiveAIFilters(clean);
  const queryTokens = clean.query
    ? normalizeSearchText(clean.query).split(" ").filter(Boolean)
    : [];

  return projects.filter((project) => {
    if (clean.layers.length > 0) {
      const layerSet = new Set(project.stackLayers);
      const matchesLayers =
        clean.layerMatchMode === "all"
          ? clean.layers.every((layer) => layerSet.has(layer))
          : clean.layers.some((layer) => layerSet.has(layer));
      if (!matchesLayers) return false;
    }

    if (clean.domains.length > 0 && !clean.domains.includes(project.domain)) {
      return false;
    }

    if (clean.minMaturity !== null) {
      const currentRank = DEVOPS_MATURITY_RANK[project.devops.maturity];
      const minRank = DEVOPS_MATURITY_RANK[clean.minMaturity];
      if (currentRank < minRank) return false;
    }

    if (clean.roleTags.length > 0) {
      const tagSet = new Set(project.roleTags);
      if (!clean.roleTags.some((tag) => tagSet.has(tag))) return false;
    }

    if (clean.stackTerms.length > 0) {
      if (
        !clean.stackTerms.every((term) => projectHasStackTerm(project, term))
      ) {
        return false;
      }
    }

    if (clean.hasFullstackApiOnly) {
      const hasApi =
        project.fullstack.hasApplicationCode &&
        project.fullstack.apis.length > 0;
      if (!hasApi) return false;
    }

    if (
      aiFilters.aiLayers.length > 0 ||
      aiFilters.aiStatus.length > 0 ||
      aiFilters.hasRagOnly ||
      aiFilters.hasGuardrailsOnly
    ) {
      const aiProfile = resolveProjectAIProfile(project);

      if (aiFilters.aiLayers.length > 0) {
        const matchesAILayers =
          clean.layerMatchMode === "all"
            ? aiFilters.aiLayers.every(
                (layer) => aiProfile[layer].status !== "none",
              )
            : aiFilters.aiLayers.some(
                (layer) => aiProfile[layer].status !== "none",
              );
        if (!matchesAILayers) return false;
      }

      if (
        aiFilters.aiStatus.length > 0 &&
        !aiFilters.aiStatus.includes(aiProfile.overallStatus)
      ) {
        return false;
      }

      if (aiFilters.hasRagOnly) {
        const ragActive =
          aiProfile.rag.status === "verified" ||
          aiProfile.rag.status === "partial";
        if (!ragActive) return false;
      }

      if (aiFilters.hasGuardrailsOnly) {
        const guardrailsActive =
          aiProfile.guardrails.status === "verified" ||
          aiProfile.guardrails.status === "partial";
        if (!guardrailsActive) return false;
      }
    }

    if (queryTokens.length > 0) {
      const corpus = buildSearchCorpus(project, locale);
      if (!queryTokens.every((token) => corpus.includes(token))) {
        return false;
      }
    }

    return true;
  });
}

function compareProjects(
  a: Project,
  b: Project,
  sortBy: ProjectSortBy,
  direction: SortDirection,
  locale: Locale,
): number {
  const factor = direction === "asc" ? 1 : -1;
  let primary = 0;

  switch (sortBy) {
    case "relevance":
      primary = a.roleFitScore - b.roleFitScore;
      break;
    case "recency":
      primary = a.updatedAt.localeCompare(b.updatedAt);
      break;
    case "complexity":
      primary = a.complexityScore - b.complexityScore;
      break;
    case "maturity":
      primary =
        DEVOPS_MATURITY_RANK[a.devops.maturity] -
        DEVOPS_MATURITY_RANK[b.devops.maturity];
      break;
    case "ai_maturity":
      primary = computeAIMaturityScore(a) - computeAIMaturityScore(b);
      break;
    case "title":
      primary = a.title[locale].localeCompare(b.title[locale], locale, {
        sensitivity: "base",
      });
      break;
  }

  if (primary !== 0) return primary * factor;

  // Deterministic tie-breakers: higher roleFitScore first, then slug ascending.
  if (a.roleFitScore !== b.roleFitScore) {
    return b.roleFitScore - a.roleFitScore;
  }
  return a.slug.localeCompare(b.slug);
}

export function sortProjects(
  projects: readonly Project[],
  sortBy: ProjectSortBy,
  direction: SortDirection,
  locale: Locale,
): readonly Project[] {
  return [...projects].sort((a, b) =>
    compareProjects(a, b, sortBy, direction, locale),
  );
}

export function groupProjectsByLayer(
  projects: readonly Project[],
): Readonly<Record<StackLayer, readonly Project[]>> {
  const grouped: Record<StackLayer, Project[]> = {
    frontend: [],
    backend: [],
    infra: [],
    ci_cd: [],
    observability: [],
    security: [],
  };

  for (const project of projects) {
    for (const layer of project.stackLayers) {
      grouped[layer].push(project);
    }
  }

  return grouped;
}

export function groupProjectsByDomain(
  projects: readonly Project[],
): Readonly<Record<ProjectDomain, readonly Project[]>> {
  const grouped: Record<ProjectDomain, Project[]> = {
    "fullstack-ops": [],
    platform: [],
    "cloud-iac": [],
    delivery: [],
    orchestration: [],
  };

  for (const project of projects) {
    grouped[project.domain].push(project);
  }

  return grouped;
}

export function groupProjectsByAILayer(
  projects: readonly Project[],
): Readonly<Record<AILayer, readonly Project[]>> {
  const grouped: Record<AILayer, Project[]> = {
    agents: [],
    rag: [],
    evaluations: [],
    guardrails: [],
    llmops: [],
  };

  for (const project of projects) {
    const profile = resolveProjectAIProfile(project);
    for (const layer of AI_LAYERS) {
      if (profile[layer].status !== "none") {
        grouped[layer].push(project);
      }
    }
  }

  return grouped;
}

export function computeAIDistributionSummary(
  projects: readonly Project[],
): AIDistributionSummary {
  const countByAILayer: Record<AILayer, number> = {
    agents: 0,
    rag: 0,
    evaluations: 0,
    guardrails: 0,
    llmops: 0,
  };
  const countByVerifiedOrPartialAILayer: Record<AILayer, number> = {
    agents: 0,
    rag: 0,
    evaluations: 0,
    guardrails: 0,
    llmops: 0,
  };
  const countByAIStatus: Record<AICapabilityStatus, number> = {
    verified: 0,
    partial: 0,
    planned: 0,
    none: 0,
  };

  let projectsWithAICount = 0;
  let plannedAICount = 0;
  let ragEnabledCount = 0;
  let guardrailsEnabledCount = 0;
  let evaluationsVerifiedCount = 0;

  for (const project of projects) {
    const profile = resolveProjectAIProfile(project);
    for (const status of AI_CAPABILITY_STATUSES) {
      if (profile.overallStatus === status) {
        countByAIStatus[status] += 1;
      }
    }

    if (
      profile.overallStatus === "verified" ||
      profile.overallStatus === "partial"
    ) {
      projectsWithAICount += 1;
    } else if (profile.overallStatus === "planned") {
      plannedAICount += 1;
    }

    for (const layer of AI_LAYERS) {
      const layerStatus = profile[layer].status;
      if (layerStatus !== "none") {
        countByAILayer[layer] += 1;
      }
      if (layerStatus === "verified" || layerStatus === "partial") {
        countByVerifiedOrPartialAILayer[layer] += 1;
      }
    }

    if (profile.rag.status === "verified" || profile.rag.status === "partial") {
      ragEnabledCount += 1;
    }
    if (
      profile.guardrails.status === "verified" ||
      profile.guardrails.status === "partial"
    ) {
      guardrailsEnabledCount += 1;
    }
    if (profile.evaluations.status === "verified") {
      evaluationsVerifiedCount += 1;
    }
  }

  return {
    projectsWithAICount,
    plannedAICount,
    countByAILayer,
    countByVerifiedOrPartialAILayer,
    countByAIStatus,
    ragEnabledCount,
    guardrailsEnabledCount,
    evaluationsVerifiedCount,
  };
}

const EXPLICIT_TECH_LAYERS: Readonly<Record<string, StackLayer>> = {
  react: "frontend",
  "next.js": "frontend",
  python: "backend",
  fastapi: "backend",
  go: "backend",
  postgresql: "backend",
  pytest: "backend",
  terraform: "infra",
  aws: "infra",
  vpc: "infra",
  alb: "infra",
  "ec2 auto scaling": "infra",
  s3: "infra",
  dynamodb: "infra",
  docker: "infra",
  "docker compose": "infra",
  kubernetes: "infra",
  kind: "infra",
  "amazon ecr": "infra",
  "aws app runner": "infra",
  nginx: "infra",
  caddy: "infra",
  configmap: "infra",
  "pv/pvc": "infra",
  "github actions": "ci_cd",
  ansible: "ci_cd",
  prometheus: "observability",
  grafana: "observability",
  cloudwatch: "observability",
  hpa: "observability",
  trivy: "security",
  "syft (sbom)": "security",
  "aws iam (oidc)": "security",
  iam: "security",
  ssm: "security",
  secret: "security",
};

function classifyTechnologyLayer(project: Project, tech: string): StackLayer {
  const key = normalizeSearchText(tech);
  const direct = EXPLICIT_TECH_LAYERS[key];
  if (direct) return direct;

  const exactIn = (items: readonly string[]) =>
    items.some((item) => normalizeSearchText(item) === key);

  if (key.includes("react") || key.includes("next") || key.includes("web")) {
    return "frontend";
  }
  if (
    exactIn(project.fullstack.languages) ||
    exactIn(project.fullstack.frameworks) ||
    exactIn(project.fullstack.databases)
  ) {
    return "backend";
  }

  const containsIn = (items: readonly string[]) =>
    items.some((item) => normalizeSearchText(item).includes(key));

  if (containsIn(project.devops.observability)) return "observability";
  if (containsIn(project.devops.ciCd)) return "ci_cd";
  if (
    containsIn(project.devops.iac) ||
    containsIn(project.devops.containersAndOrchestration) ||
    containsIn(project.devops.networking)
  ) {
    return "infra";
  }
  if (
    containsIn(project.devops.securityAndSupplyChain) ||
    containsIn(project.devops.authAndIdentity)
  ) {
    return "security";
  }
  return "backend";
}

export function buildCapabilityMatrix(
  projects: readonly Project[],
): readonly CapabilityMatrixRow[] {
  const index = new Map<
    string,
    { technology: string; layer: StackLayer; slugs: Set<string> }
  >();

  for (const project of projects) {
    for (const tech of project.stack) {
      const normalized = tech.trim();
      const key = normalized.toLowerCase();
      const existing = index.get(key);
      if (existing) {
        existing.slugs.add(project.slug);
      } else {
        index.set(key, {
          technology: normalized,
          layer: classifyTechnologyLayer(project, normalized),
          slugs: new Set([project.slug]),
        });
      }
    }
  }

  const layerOrder = new Map<StackLayer, number>(
    STACK_LAYERS.map((layer, idx) => [layer, idx]),
  );

  return Array.from(index.values())
    .map((entry) => {
      const projectSlugs = Array.from(entry.slugs).sort();
      return {
        technology: entry.technology,
        layer: entry.layer,
        projectSlugs,
        projectCount: projectSlugs.length,
      };
    })
    .sort((a, b) => {
      const layerDiff =
        (layerOrder.get(a.layer) ?? 0) - (layerOrder.get(b.layer) ?? 0);
      if (layerDiff !== 0) return layerDiff;
      if (b.projectCount !== a.projectCount) {
        return b.projectCount - a.projectCount;
      }
      return a.technology.localeCompare(b.technology);
    });
}

export function computePortfolioSummary(
  allProjects: readonly Project[],
  matchingProjects: readonly Project[] = allProjects,
): PortfolioSummary {
  const countByLayer: Record<StackLayer, number> = {
    frontend: 0,
    backend: 0,
    infra: 0,
    ci_cd: 0,
    observability: 0,
    security: 0,
  };
  const countByDomain: Record<ProjectDomain, number> = {
    "fullstack-ops": 0,
    platform: 0,
    "cloud-iac": 0,
    delivery: 0,
    orchestration: 0,
  };
  const countByMaturity: Record<DevOpsMaturityLevel, number> = {
    foundational: 0,
    operational: 0,
    hardened: 0,
    "production-grade": 0,
  };

  let fullstackCapableCount = 0;
  let ciCdAutomatedCount = 0;
  let supplyChainHardenedCount = 0;
  let observabilityEnabledCount = 0;
  const stackTerms = new Set<string>();

  for (const project of matchingProjects) {
    for (const layer of STACK_LAYERS) {
      if (project.stackLayers.includes(layer)) {
        countByLayer[layer] += 1;
      }
    }
    for (const domain of PROJECT_DOMAINS) {
      if (project.domain === domain) {
        countByDomain[domain] += 1;
      }
    }
    for (const maturity of DEVOPS_MATURITY_LEVELS) {
      if (project.devops.maturity === maturity) {
        countByMaturity[maturity] += 1;
      }
    }

    if (project.fullstack.hasApplicationCode) {
      fullstackCapableCount += 1;
    }
    if (project.devops.ciCd.length > 0) {
      ciCdAutomatedCount += 1;
    }
    if (project.devops.securityAndSupplyChain.length > 0) {
      supplyChainHardenedCount += 1;
    }
    if (project.devops.observability.length > 0) {
      observabilityEnabledCount += 1;
    }
  }

  for (const project of allProjects) {
    for (const item of project.stack) {
      stackTerms.add(item);
    }
  }

  return {
    totalProjects: allProjects.length,
    matchingProjects: matchingProjects.length,
    countByLayer,
    countByDomain,
    countByMaturity,
    fullstackCapableCount,
    ciCdAutomatedCount,
    supplyChainHardenedCount,
    observabilityEnabledCount,
    availableStackTerms: Array.from(stackTerms).sort((a, b) =>
      a.localeCompare(b),
    ),
    capabilityMatrix: buildCapabilityMatrix(allProjects),
    aiSummary: computeAIDistributionSummary(matchingProjects),
  };
}

export function queryProjects(
  projects: readonly Project[],
  filters: ProjectFilterState,
  locale: Locale,
): ProjectQueryResult {
  const appliedFilters = sanitizeFilterState(filters);
  const filtered = filterProjects(projects, appliedFilters, locale);
  const sorted = sortProjects(
    filtered,
    appliedFilters.sortBy,
    appliedFilters.sortDirection,
    locale,
  );

  return {
    items: sorted,
    total: sorted.length,
    summary: computePortfolioSummary(projects, sorted),
    appliedFilters,
  };
}

/**
 * Serializes active non-default filters to deterministic URLSearchParams so UI
 * components can sync shareable filter state without altering public routes.
 */
export function serializeFiltersToSearchParams(
  filters: ProjectFilterState,
): URLSearchParams {
  const clean = sanitizeFilterState(filters);
  const params = new URLSearchParams();

  if (clean.query) params.set("q", clean.query);
  if (clean.layers.length > 0) params.set("layers", clean.layers.join(","));
  if (clean.layerMatchMode !== DEFAULT_PROJECT_FILTER_STATE.layerMatchMode) {
    params.set("match", clean.layerMatchMode);
  }
  if (clean.domains.length > 0) params.set("domains", clean.domains.join(","));
  if (clean.minMaturity) params.set("maturity", clean.minMaturity);
  if (clean.roleTags.length > 0) params.set("roles", clean.roleTags.join(","));
  if (clean.stackTerms.length > 0) {
    params.set("stack", clean.stackTerms.join(","));
  }
  if (clean.hasFullstackApiOnly) params.set("fullstack", "1");
  const aiFilters = getActiveAIFilters(clean);
  if (aiFilters.aiLayers.length > 0) {
    params.set("aiLayers", aiFilters.aiLayers.join(","));
  }
  if (aiFilters.aiStatus.length > 0) {
    params.set("aiStatus", aiFilters.aiStatus.join(","));
  }
  if (aiFilters.hasRagOnly) params.set("rag", "1");
  if (aiFilters.hasGuardrailsOnly) params.set("guardrails", "1");
  if (clean.sortBy !== DEFAULT_PROJECT_FILTER_STATE.sortBy) {
    params.set("sort", clean.sortBy);
  }
  if (clean.sortDirection !== DEFAULT_PROJECT_FILTER_STATE.sortDirection) {
    params.set("dir", clean.sortDirection);
  }

  return params;
}

export function parseFiltersFromSearchParams(
  input: URLSearchParams | string,
): ProjectFilterState {
  const params =
    typeof input === "string"
      ? new URLSearchParams(input.startsWith("?") ? input.slice(1) : input)
      : input;

  const splitCsv = (key: string): string[] => {
    const raw = params.get(key);
    if (!raw) return [];
    return raw
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);
  };

  return sanitizeFilterState({
    query: params.get("q") ?? "",
    layers: splitCsv("layers"),
    layerMatchMode: params.get("match") ?? undefined,
    domains: splitCsv("domains"),
    minMaturity: params.get("maturity") ?? null,
    roleTags: splitCsv("roles"),
    stackTerms: splitCsv("stack"),
    hasFullstackApiOnly:
      params.get("fullstack") === "1" || params.get("fullstack") === "true",
    aiLayers: splitCsv("aiLayers"),
    aiStatus: splitCsv("aiStatus"),
    hasRagOnly: params.get("rag") === "1" || params.get("rag") === "true",
    hasGuardrailsOnly:
      params.get("guardrails") === "1" || params.get("guardrails") === "true",
    sortBy: params.get("sort") ?? undefined,
    sortDirection: params.get("dir") ?? undefined,
  });
}
