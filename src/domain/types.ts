/**
 * Framework-agnostic Fullstack + DevOps domain model.
 *
 * Intentionally decoupled from React, Next.js, Tailwind and UI icon registries
 * so all business logic, filtering, validation and serialization remain pure,
 * testable and reusable across SSR, client hooks and CI scripts.
 */

export type Locale = "pt-BR" | "en-US";

export type LocalizedText = Readonly<Record<Locale, string>>;

export const SUPPORTED_LOCALES = ["pt-BR", "en-US"] as const;

export const STACK_LAYERS = [
  "frontend",
  "backend",
  "infra",
  "ci_cd",
  "observability",
  "security",
] as const;

export type StackLayer = (typeof STACK_LAYERS)[number];

export const PROJECT_DOMAINS = [
  "fullstack-ops",
  "platform",
  "cloud-iac",
  "delivery",
  "orchestration",
] as const;

export type ProjectDomain = (typeof PROJECT_DOMAINS)[number];

export const DEVOPS_MATURITY_LEVELS = [
  "foundational",
  "operational",
  "hardened",
  "production-grade",
] as const;

export type DevOpsMaturityLevel = (typeof DEVOPS_MATURITY_LEVELS)[number];

export const DEVOPS_MATURITY_RANK: Readonly<
  Record<DevOpsMaturityLevel, number>
> = {
  foundational: 1,
  operational: 2,
  hardened: 3,
  "production-grade": 4,
};

export const ROLE_ALIGNMENT_TAGS = [
  "fullstack-devops",
  "platform-engineering",
  "cloud-infra",
  "sre-reliability",
  "devsecops",
] as const;

export type RoleAlignmentTag = (typeof ROLE_ALIGNMENT_TAGS)[number];

export const TRADEOFF_SEVERITIES = ["low", "medium", "high"] as const;

export type TradeoffSeverity = (typeof TRADEOFF_SEVERITIES)[number];

export const DEPLOYMENT_ENVIRONMENTS = [
  "local-lab",
  "ci-ephemeral",
  "aws-multi-env",
  "github-pages",
] as const;

export type DeploymentEnvironment = (typeof DEPLOYMENT_ENVIRONMENTS)[number];

export const AI_LAYERS = [
  "agents",
  "rag",
  "evaluations",
  "guardrails",
  "llmops",
] as const;

export type AILayer = (typeof AI_LAYERS)[number];

export const AI_CAPABILITY_STATUSES = [
  "verified",
  "partial",
  "planned",
  "none",
] as const;

export type AICapabilityStatus = (typeof AI_CAPABILITY_STATUSES)[number];

export const AI_CAPABILITY_STATUS_RANK: Readonly<
  Record<AICapabilityStatus, number>
> = {
  none: 0,
  planned: 1,
  partial: 2,
  verified: 3,
};

export const AI_EVALUATION_METRIC_STATUSES = [
  "verified",
  "planned",
  "not_applicable",
] as const;

export type AIEvaluationMetricStatus =
  (typeof AI_EVALUATION_METRIC_STATUSES)[number];

export type ArchitectureTradeoff = {
  readonly id: string;
  readonly title: LocalizedText;
  readonly impact: LocalizedText;
  readonly mitigation: LocalizedText;
  readonly layer: StackLayer;
  readonly severity: TradeoffSeverity;
  /** True when the trade-off documents a concrete gap/bug identified in review. */
  readonly knownGap: boolean;
  /** Optional repository-relative path proving the context or gap. */
  readonly evidencePath?: string;
};

export type DeploymentProof = {
  readonly environment: DeploymentEnvironment;
  readonly verificationMethod: LocalizedText;
  readonly ciWorkflowPath?: string;
  readonly iacPath?: string;
  readonly containerHardening: readonly string[];
  readonly supplyChainControls: readonly string[];
  readonly reproducibleCommand?: string;
  readonly evidenceUrl: string;
};

export type MetricSource = "verified-repo" | "ci-gate" | "derived-dataset";

export type MetricItem = {
  readonly key: string;
  readonly label: LocalizedText;
  readonly value: number | string | boolean;
  readonly unit?: string;
  readonly source: MetricSource;
  readonly evidencePath?: string;
};

export type MetricsSnapshot = {
  /** Enforces the repository policy: no invented production numbers. */
  readonly capturedPolicy: "verified-only";
  readonly items: readonly MetricItem[];
};

export type CaseStudyRef = {
  readonly slug: string;
  readonly shortTitle: string;
  readonly paths: Readonly<Record<Locale, string>>;
  readonly repository: string;
  readonly decisionCount: number;
  readonly tradeoffCount: number;
  readonly failureModeCount: number;
  readonly evidenceCount: number;
};

export type FullstackMetadata = {
  readonly hasApplicationCode: boolean;
  readonly architecturePattern: LocalizedText;
  readonly languages: readonly string[];
  readonly frameworks: readonly string[];
  readonly apis: readonly string[];
  readonly databases: readonly string[];
  readonly auth: readonly string[];
  readonly stateManagement: readonly string[];
  readonly automatedTests: readonly string[];
};

export type DevOpsMetadata = {
  readonly maturity: DevOpsMaturityLevel;
  readonly ciCd: readonly string[];
  readonly iac: readonly string[];
  readonly containersAndOrchestration: readonly string[];
  readonly authAndIdentity: readonly string[];
  readonly observability: readonly string[];
  readonly securityAndSupplyChain: readonly string[];
  readonly networking: readonly string[];
};

export type AIAgentCapability = {
  readonly status: AICapabilityStatus;
  readonly orchestrationPatterns: readonly string[];
  readonly toolsAndMcp: readonly string[];
  readonly memoryStrategy: readonly string[];
  readonly humanInTheLoop: readonly string[];
  readonly failureAndRetryControls: readonly string[];
  readonly evidencePath?: string;
};

export type AIRagCapability = {
  readonly status: AICapabilityStatus;
  readonly chunkingStrategy: readonly string[];
  readonly retrievalStrategy: readonly string[];
  readonly sources: readonly string[];
  readonly embeddingsAndIndexes: readonly string[];
  readonly citations: readonly string[];
  readonly freshnessPolicy: readonly string[];
  readonly evidencePath?: string;
};

export type AIEvaluationMetric = {
  readonly key: string;
  readonly label: LocalizedText;
  readonly status: AIEvaluationMetricStatus;
  /** Numeric/string/boolean values are allowed only when status === "verified". */
  readonly value?: number | string | boolean;
  readonly unit?: string;
  readonly source?: MetricSource;
  readonly evidencePath?: string;
};

export type AIEvaluationCapability = {
  readonly status: AICapabilityStatus;
  /** Enforces the repository policy: no invented latency, accuracy or cost benchmarks. */
  readonly capturedPolicy: "verified-only";
  readonly suitesAndDatasets: readonly string[];
  readonly verifiedMetrics: readonly AIEvaluationMetric[];
  readonly ciRegressionGates: readonly string[];
  readonly evidencePath?: string;
};

export type AIGuardrailsCapability = {
  readonly status: AICapabilityStatus;
  readonly inputOutputValidation: readonly string[];
  readonly piiAndSecretsControls: readonly string[];
  readonly promptInjectionDefenses: readonly string[];
  readonly costAndTokenLimits: readonly string[];
  readonly deterministicFallback: readonly string[];
  readonly evidencePath?: string;
};

export type AILLMOpsCapability = {
  readonly status: AICapabilityStatus;
  readonly tracingAndObservability: readonly string[];
  readonly promptAndModelVersioning: readonly string[];
  readonly rollbackStrategy: readonly string[];
  readonly evidencePath?: string;
};

export type AICapabilityProfile = {
  readonly overallStatus: AICapabilityStatus;
  readonly summary: LocalizedText;
  readonly activeLayers: readonly AILayer[];
  readonly agents: AIAgentCapability;
  readonly rag: AIRagCapability;
  readonly evaluations: AIEvaluationCapability;
  readonly guardrails: AIGuardrailsCapability;
  readonly llmops: AILLMOpsCapability;
};

export type Project = {
  readonly id: string;
  readonly slug: string;
  readonly shortTitle: string;
  readonly title: LocalizedText;
  readonly summary: LocalizedText;
  readonly problem: LocalizedText;
  readonly proves: LocalizedText;
  readonly repository: string;
  readonly featured: boolean;
  /** ISO year-month ("YYYY-MM") for deterministic recency ordering. */
  readonly updatedAt: string;
  /** Engineering complexity on a 1..5 scale. */
  readonly complexityScore: 1 | 2 | 3 | 4 | 5;
  /** Relevance score (0..100) for Fullstack + DevOps job positioning. */
  readonly roleFitScore: number;
  readonly domain: ProjectDomain;
  readonly stackLayers: readonly StackLayer[];
  readonly roleTags: readonly RoleAlignmentTag[];
  readonly stack: readonly string[];
  readonly fullstack: FullstackMetadata;
  readonly devops: DevOpsMetadata;
  /** Optional additive AI / LLMOps capability profile; omit or use status "none" when N/A. */
  readonly aiMetadata?: AICapabilityProfile;
  readonly tradeoffs: readonly ArchitectureTradeoff[];
  readonly deploymentProof: DeploymentProof;
  readonly metrics: MetricsSnapshot;
  readonly caseStudyRef: CaseStudyRef;
};

/* ----------------------------------------------------- Query & Filtering -- */

export const PROJECT_SORT_OPTIONS = [
  "relevance",
  "recency",
  "complexity",
  "maturity",
  "title",
] as const;

export const AI_PROJECT_SORT_OPTIONS = [
  ...PROJECT_SORT_OPTIONS,
  "ai_maturity",
] as const;

export type ProjectSortBy = (typeof AI_PROJECT_SORT_OPTIONS)[number];

export type SortDirection = "asc" | "desc";

export type LayerMatchMode = "any" | "all";

export type ProjectFilterState = {
  readonly query: string;
  readonly layers: readonly StackLayer[];
  readonly layerMatchMode: LayerMatchMode;
  readonly domains: readonly ProjectDomain[];
  readonly minMaturity: DevOpsMaturityLevel | null;
  readonly roleTags: readonly RoleAlignmentTag[];
  readonly stackTerms: readonly string[];
  readonly hasFullstackApiOnly: boolean;
  readonly aiLayers?: readonly AILayer[];
  readonly aiStatus?: readonly AICapabilityStatus[];
  readonly hasRagOnly?: boolean;
  readonly hasGuardrailsOnly?: boolean;
  readonly sortBy: ProjectSortBy;
  readonly sortDirection: SortDirection;
};

export type CapabilityMatrixRow = {
  readonly technology: string;
  readonly layer: StackLayer;
  readonly projectSlugs: readonly string[];
  readonly projectCount: number;
};

export type AIDistributionSummary = {
  readonly projectsWithAICount: number;
  readonly plannedAICount: number;
  readonly countByAILayer: Readonly<Record<AILayer, number>>;
  readonly countByVerifiedOrPartialAILayer: Readonly<Record<AILayer, number>>;
  readonly countByAIStatus: Readonly<Record<AICapabilityStatus, number>>;
  readonly ragEnabledCount: number;
  readonly guardrailsEnabledCount: number;
  readonly evaluationsVerifiedCount: number;
};

export type PortfolioSummary = {
  readonly totalProjects: number;
  readonly matchingProjects: number;
  readonly countByLayer: Readonly<Record<StackLayer, number>>;
  readonly countByDomain: Readonly<Record<ProjectDomain, number>>;
  readonly countByMaturity: Readonly<Record<DevOpsMaturityLevel, number>>;
  readonly fullstackCapableCount: number;
  readonly ciCdAutomatedCount: number;
  readonly supplyChainHardenedCount: number;
  readonly observabilityEnabledCount: number;
  readonly availableStackTerms: readonly string[];
  readonly capabilityMatrix: readonly CapabilityMatrixRow[];
  readonly aiSummary: AIDistributionSummary;
};

export type ProjectQueryResult = {
  readonly items: readonly Project[];
  readonly total: number;
  readonly summary: PortfolioSummary;
  readonly appliedFilters: ProjectFilterState;
};

/* ---------------------------------------------------------- State & I/O -- */

export type AsyncStatus = "idle" | "loading" | "success" | "empty" | "error";

export type PortfolioErrorCode =
  | "FETCH_FAILED"
  | "HTTP_ERROR"
  | "INVALID_JSON"
  | "SCHEMA_VALIDATION_FAILED"
  | "TIMEOUT";

export type PortfolioError = {
  readonly code: PortfolioErrorCode;
  readonly message: string;
  readonly recoverable: boolean;
};

export type PortfolioState = {
  readonly status: AsyncStatus;
  readonly locale: Locale;
  readonly filters: ProjectFilterState;
  readonly allProjects: readonly Project[];
  readonly filteredProjects: readonly Project[];
  readonly summary: PortfolioSummary;
  readonly selectedSlug: string | null;
  readonly error: PortfolioError | null;
  readonly fallbackUsed: boolean;
  readonly lastSyncedAt: string | null;
};

export type PortfolioManifest = {
  readonly schemaVersion: "1.0.0";
  readonly positioning: {
    readonly targetTrack: "fullstack-devops";
    readonly headline: LocalizedText;
    readonly valueProposition: LocalizedText;
    readonly corePillars: readonly {
      readonly id: StackLayer;
      readonly label: LocalizedText;
    }[];
  };
  readonly projects: readonly Project[];
  readonly summary: PortfolioSummary;
};
