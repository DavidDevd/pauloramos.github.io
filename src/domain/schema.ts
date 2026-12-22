import {
  AI_CAPABILITY_STATUSES,
  AI_EVALUATION_METRIC_STATUSES,
  AI_LAYERS,
  DEPLOYMENT_ENVIRONMENTS,
  DEVOPS_MATURITY_LEVELS,
  PROJECT_DOMAINS,
  ROLE_ALIGNMENT_TAGS,
  STACK_LAYERS,
  TRADEOFF_SEVERITIES,
  type AIAgentCapability,
  type AICapabilityProfile,
  type AICapabilityStatus,
  type AIEvaluationCapability,
  type AIEvaluationMetric,
  type AIEvaluationMetricStatus,
  type AIGuardrailsCapability,
  type AILayer,
  type AILLMOpsCapability,
  type AIRagCapability,
  type ArchitectureTradeoff,
  type CaseStudyRef,
  type DeploymentEnvironment,
  type DeploymentProof,
  type DevOpsMaturityLevel,
  type DevOpsMetadata,
  type FullstackMetadata,
  type LocalizedText,
  type MetricsSnapshot,
  type MetricSource,
  type Project,
  type ProjectDomain,
  type RoleAlignmentTag,
  type StackLayer,
  type TradeoffSeverity,
} from "@/domain/types";

export type ValidationIssue = {
  readonly path: string;
  readonly code: string;
  readonly message: string;
};

export type ValidationResult<T> =
  | { readonly ok: true; readonly data: T; readonly issues: readonly [] }
  | { readonly ok: false; readonly issues: readonly ValidationIssue[] };

export type NormalizedCatalogResult = {
  readonly projects: readonly Project[];
  readonly droppedCount: number;
  readonly fallbackUsed: boolean;
  readonly issues: readonly ValidationIssue[];
};

export type NormalizedAIProfileResult = {
  readonly profile: AICapabilityProfile;
  readonly fallbackUsed: boolean;
  readonly issues: readonly ValidationIssue[];
};

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const YEAR_MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;
const HTTPS_URL_PATTERN = /^https:\/\/[^\s/$.?#].[^\s]*$/i;
const GITHUB_REPO_PATTERN = /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+$/;
const PLACEHOLDER_MARKER = /\b(TODO|TBD|FIXME|XXX)\b/;
const PLACEHOLDER_FILLER = /lorem ipsum|\bplaceholder\b/i;

const METRIC_SOURCES: readonly MetricSource[] = [
  "verified-repo",
  "ci-gate",
  "derived-dataset",
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isRepoRelativePath(value: unknown): value is string {
  return (
    isNonEmptyString(value) &&
    !value.startsWith("/") &&
    !value.includes("..") &&
    !/^https?:/i.test(value)
  );
}

function hasBalancedBackticks(value: string): boolean {
  return (value.match(/`/g) ?? []).length % 2 === 0 && !value.includes("``");
}

function checkHouseStyle(
  value: string,
  path: string,
  issues: ValidationIssue[],
): void {
  if (PLACEHOLDER_MARKER.test(value) || PLACEHOLDER_FILLER.test(value)) {
    issues.push({
      path,
      code: "PLACEHOLDER_TEXT",
      message: "Text must not contain placeholder markers.",
    });
  }
  if (value.includes("\u2014")) {
    issues.push({
      path,
      code: "EM_DASH_DISALLOWED",
      message: "House style disallows em dashes in content.",
    });
  }
  if (!hasBalancedBackticks(value)) {
    issues.push({
      path,
      code: "UNBALANCED_CODE_MARKUP",
      message: "Inline code backticks must be balanced and non-empty.",
    });
  }
}

export function isStackLayer(value: unknown): value is StackLayer {
  return (
    typeof value === "string" &&
    (STACK_LAYERS as readonly string[]).includes(value)
  );
}

export function isProjectDomain(value: unknown): value is ProjectDomain {
  return (
    typeof value === "string" &&
    (PROJECT_DOMAINS as readonly string[]).includes(value)
  );
}

export function isDevOpsMaturityLevel(
  value: unknown,
): value is DevOpsMaturityLevel {
  return (
    typeof value === "string" &&
    (DEVOPS_MATURITY_LEVELS as readonly string[]).includes(value)
  );
}

export function isRoleAlignmentTag(value: unknown): value is RoleAlignmentTag {
  return (
    typeof value === "string" &&
    (ROLE_ALIGNMENT_TAGS as readonly string[]).includes(value)
  );
}

export function isTradeoffSeverity(value: unknown): value is TradeoffSeverity {
  return (
    typeof value === "string" &&
    (TRADEOFF_SEVERITIES as readonly string[]).includes(value)
  );
}

export function isDeploymentEnvironment(
  value: unknown,
): value is DeploymentEnvironment {
  return (
    typeof value === "string" &&
    (DEPLOYMENT_ENVIRONMENTS as readonly string[]).includes(value)
  );
}

export function isAILayer(value: unknown): value is AILayer {
  return (
    typeof value === "string" &&
    (AI_LAYERS as readonly string[]).includes(value)
  );
}

export function isAICapabilityStatus(
  value: unknown,
): value is AICapabilityStatus {
  return (
    typeof value === "string" &&
    (AI_CAPABILITY_STATUSES as readonly string[]).includes(value)
  );
}

export function isAIEvaluationMetricStatus(
  value: unknown,
): value is AIEvaluationMetricStatus {
  return (
    typeof value === "string" &&
    (AI_EVALUATION_METRIC_STATUSES as readonly string[]).includes(value)
  );
}

export const DEFAULT_AI_SUMMARY: LocalizedText = {
  "pt-BR":
    "Nenhuma camada de IA/LLM está implementada neste projeto; o escopo atual cobre apenas engenharia fullstack, infraestrutura e operações.",
  "en-US":
    "No AI/LLM layers are implemented in this project; current scope covers fullstack, infrastructure and operations engineering only.",
};

/**
 * Creates a deterministic, transparent "none" AI capability profile for
 * projects without AI layers or as a safe fallback for malformed payloads.
 */
export function createDefaultAICapabilityProfile(
  summary: LocalizedText = DEFAULT_AI_SUMMARY,
): AICapabilityProfile {
  return {
    overallStatus: "none",
    summary,
    activeLayers: [],
    agents: {
      status: "none",
      orchestrationPatterns: [],
      toolsAndMcp: [],
      memoryStrategy: [],
      humanInTheLoop: [],
      failureAndRetryControls: [],
    },
    rag: {
      status: "none",
      chunkingStrategy: [],
      retrievalStrategy: [],
      sources: [],
      embeddingsAndIndexes: [],
      citations: [],
      freshnessPolicy: [],
    },
    evaluations: {
      status: "none",
      capturedPolicy: "verified-only",
      suitesAndDatasets: [],
      verifiedMetrics: [],
      ciRegressionGates: [],
    },
    guardrails: {
      status: "none",
      inputOutputValidation: [],
      piiAndSecretsControls: [],
      promptInjectionDefenses: [],
      costAndTokenLimits: [],
      deterministicFallback: [],
    },
    llmops: {
      status: "none",
      tracingAndObservability: [],
      promptAndModelVersioning: [],
      rollbackStrategy: [],
    },
  };
}

export const DEFAULT_AI_CAPABILITY_PROFILE: AICapabilityProfile =
  createDefaultAICapabilityProfile();

export function resolveProjectAIProfile(
  project: Pick<Project, "aiMetadata">,
): AICapabilityProfile {
  return project.aiMetadata ?? DEFAULT_AI_CAPABILITY_PROFILE;
}

export function isLocalizedText(value: unknown): value is LocalizedText {
  if (!isRecord(value)) return false;
  return isNonEmptyString(value["pt-BR"]) && isNonEmptyString(value["en-US"]);
}

function validateLocalizedText(
  value: unknown,
  path: string,
  issues: ValidationIssue[],
): value is LocalizedText {
  if (!isRecord(value)) {
    issues.push({
      path,
      code: "INVALID_LOCALIZED_TEXT",
      message: "Expected object with pt-BR and en-US strings.",
    });
    return false;
  }

  let valid = true;
  for (const locale of ["pt-BR", "en-US"] as const) {
    const raw = value[locale];
    if (!isNonEmptyString(raw)) {
      issues.push({
        path: `${path}.${locale}`,
        code: "EMPTY_TRANSLATION",
        message: `Expected non-empty ${locale} string.`,
      });
      valid = false;
    } else {
      checkHouseStyle(raw, `${path}.${locale}`, issues);
    }
  }
  return valid;
}

function validateStringList(
  value: unknown,
  path: string,
  issues: ValidationIssue[],
  options: { minLength?: number; unique?: boolean } = {},
): value is readonly string[] {
  if (!Array.isArray(value)) {
    issues.push({
      path,
      code: "INVALID_ARRAY",
      message: "Expected an array of strings.",
    });
    return false;
  }

  const minLength = options.minLength ?? 0;
  if (value.length < minLength) {
    issues.push({
      path,
      code: "ARRAY_TOO_SHORT",
      message: `Expected at least ${minLength} item(s).`,
    });
  }

  const seen = new Set<string>();
  let valid = true;
  value.forEach((item, index) => {
    const itemPath = `${path}[${index}]`;
    if (!isNonEmptyString(item)) {
      issues.push({
        path: itemPath,
        code: "INVALID_STRING_ITEM",
        message: "Expected non-empty string.",
      });
      valid = false;
      return;
    }
    checkHouseStyle(item, itemPath, issues);
    if (options.unique) {
      const key = item.trim().toLowerCase();
      if (seen.has(key)) {
        issues.push({
          path: itemPath,
          code: "DUPLICATE_ITEM",
          message: `Duplicate value "${item}".`,
        });
        valid = false;
      }
      seen.add(key);
    }
  });

  return valid;
}

function validateEnumList<T extends string>(
  value: unknown,
  path: string,
  guard: (item: unknown) => item is T,
  issues: ValidationIssue[],
  minLength = 1,
): value is readonly T[] {
  if (!Array.isArray(value)) {
    issues.push({
      path,
      code: "INVALID_ARRAY",
      message: "Expected an array.",
    });
    return false;
  }
  if (value.length < minLength) {
    issues.push({
      path,
      code: "ARRAY_TOO_SHORT",
      message: `Expected at least ${minLength} item(s).`,
    });
  }

  const seen = new Set<string>();
  let valid = true;
  value.forEach((item, index) => {
    const itemPath = `${path}[${index}]`;
    if (!guard(item)) {
      issues.push({
        path: itemPath,
        code: "INVALID_ENUM_VALUE",
        message: `Unsupported enum value "${String(item)}".`,
      });
      valid = false;
      return;
    }
    if (seen.has(item)) {
      issues.push({
        path: itemPath,
        code: "DUPLICATE_ENUM_VALUE",
        message: `Duplicate value "${item}".`,
      });
      valid = false;
    }
    seen.add(item);
  });

  return valid;
}

function validateTradeoff(
  value: unknown,
  path: string,
  issues: ValidationIssue[],
): value is ArchitectureTradeoff {
  if (!isRecord(value)) {
    issues.push({
      path,
      code: "INVALID_TRADEOFF",
      message: "Expected trade-off object.",
    });
    return false;
  }

  if (!isNonEmptyString(value.id) || !SLUG_PATTERN.test(value.id)) {
    issues.push({
      path: `${path}.id`,
      code: "INVALID_SLUG",
      message: "Trade-off id must be a URL-safe slug.",
    });
  }
  validateLocalizedText(value.title, `${path}.title`, issues);
  validateLocalizedText(value.impact, `${path}.impact`, issues);
  validateLocalizedText(value.mitigation, `${path}.mitigation`, issues);
  if (!isStackLayer(value.layer)) {
    issues.push({
      path: `${path}.layer`,
      code: "INVALID_STACK_LAYER",
      message: "Invalid stack layer on trade-off.",
    });
  }
  if (!isTradeoffSeverity(value.severity)) {
    issues.push({
      path: `${path}.severity`,
      code: "INVALID_SEVERITY",
      message: "Invalid trade-off severity.",
    });
  }
  if (typeof value.knownGap !== "boolean") {
    issues.push({
      path: `${path}.knownGap`,
      code: "INVALID_BOOLEAN",
      message: "knownGap must be a boolean.",
    });
  }
  if (
    value.evidencePath !== undefined &&
    !isRepoRelativePath(value.evidencePath)
  ) {
    issues.push({
      path: `${path}.evidencePath`,
      code: "INVALID_EVIDENCE_PATH",
      message: "evidencePath must be repository-relative.",
    });
  }

  return true;
}

function validateDeploymentProof(
  value: unknown,
  path: string,
  issues: ValidationIssue[],
): value is DeploymentProof {
  if (!isRecord(value)) {
    issues.push({
      path,
      code: "INVALID_DEPLOYMENT_PROOF",
      message: "Expected deploymentProof object.",
    });
    return false;
  }

  if (!isDeploymentEnvironment(value.environment)) {
    issues.push({
      path: `${path}.environment`,
      code: "INVALID_ENVIRONMENT",
      message: "Invalid deployment environment.",
    });
  }
  validateLocalizedText(
    value.verificationMethod,
    `${path}.verificationMethod`,
    issues,
  );
  if (
    value.ciWorkflowPath !== undefined &&
    !isRepoRelativePath(value.ciWorkflowPath)
  ) {
    issues.push({
      path: `${path}.ciWorkflowPath`,
      code: "INVALID_PATH",
      message: "ciWorkflowPath must be repository-relative.",
    });
  }
  if (value.iacPath !== undefined && !isRepoRelativePath(value.iacPath)) {
    issues.push({
      path: `${path}.iacPath`,
      code: "INVALID_PATH",
      message: "iacPath must be repository-relative.",
    });
  }
  validateStringList(
    value.containerHardening,
    `${path}.containerHardening`,
    issues,
    { unique: true },
  );
  validateStringList(
    value.supplyChainControls,
    `${path}.supplyChainControls`,
    issues,
    { unique: true },
  );
  if (
    value.reproducibleCommand !== undefined &&
    !isNonEmptyString(value.reproducibleCommand)
  ) {
    issues.push({
      path: `${path}.reproducibleCommand`,
      code: "INVALID_COMMAND",
      message: "reproducibleCommand must be a non-empty string when present.",
    });
  }
  if (
    !isNonEmptyString(value.evidenceUrl) ||
    !HTTPS_URL_PATTERN.test(value.evidenceUrl)
  ) {
    issues.push({
      path: `${path}.evidenceUrl`,
      code: "INVALID_URL",
      message: "evidenceUrl must be a valid HTTPS URL.",
    });
  }

  return true;
}

function validateMetrics(
  value: unknown,
  path: string,
  issues: ValidationIssue[],
): value is MetricsSnapshot {
  if (!isRecord(value)) {
    issues.push({
      path,
      code: "INVALID_METRICS",
      message: "Expected metrics object.",
    });
    return false;
  }
  if (value.capturedPolicy !== "verified-only") {
    issues.push({
      path: `${path}.capturedPolicy`,
      code: "INVALID_POLICY",
      message: 'capturedPolicy must be "verified-only".',
    });
  }
  if (!Array.isArray(value.items) || value.items.length === 0) {
    issues.push({
      path: `${path}.items`,
      code: "EMPTY_METRICS",
      message: "MetricsSnapshot must include at least one verified metric.",
    });
    return false;
  }

  const keys = new Set<string>();
  value.items.forEach((item, index) => {
    const itemPath = `${path}.items[${index}]`;
    if (!isRecord(item)) {
      issues.push({
        path: itemPath,
        code: "INVALID_METRIC_ITEM",
        message: "Expected metric item object.",
      });
      return;
    }
    if (!isNonEmptyString(item.key)) {
      issues.push({
        path: `${itemPath}.key`,
        code: "INVALID_METRIC_KEY",
        message: "Metric key must be a non-empty string.",
      });
    } else if (keys.has(item.key)) {
      issues.push({
        path: `${itemPath}.key`,
        code: "DUPLICATE_METRIC_KEY",
        message: `Duplicate metric key "${item.key}".`,
      });
    } else {
      keys.add(item.key);
    }

    validateLocalizedText(item.label, `${itemPath}.label`, issues);

    const valueType = typeof item.value;
    if (
      valueType !== "number" &&
      valueType !== "string" &&
      valueType !== "boolean"
    ) {
      issues.push({
        path: `${itemPath}.value`,
        code: "INVALID_METRIC_VALUE",
        message: "Metric value must be number, string or boolean.",
      });
    } else if (valueType === "number" && !Number.isFinite(item.value)) {
      issues.push({
        path: `${itemPath}.value`,
        code: "NON_FINITE_NUMBER",
        message: "Numeric metric must be finite.",
      });
    }

    if (
      typeof item.source !== "string" ||
      !(METRIC_SOURCES as readonly string[]).includes(item.source)
    ) {
      issues.push({
        path: `${itemPath}.source`,
        code: "INVALID_METRIC_SOURCE",
        message: "Invalid metric source.",
      });
    }
    if (
      item.evidencePath !== undefined &&
      !isRepoRelativePath(item.evidencePath)
    ) {
      issues.push({
        path: `${itemPath}.evidencePath`,
        code: "INVALID_EVIDENCE_PATH",
        message: "Metric evidencePath must be repository-relative.",
      });
    }
  });

  return true;
}

function validateFullstackMetadata(
  value: unknown,
  path: string,
  issues: ValidationIssue[],
): value is FullstackMetadata {
  if (!isRecord(value)) {
    issues.push({
      path,
      code: "INVALID_FULLSTACK_METADATA",
      message: "Expected fullstack metadata object.",
    });
    return false;
  }
  if (typeof value.hasApplicationCode !== "boolean") {
    issues.push({
      path: `${path}.hasApplicationCode`,
      code: "INVALID_BOOLEAN",
      message: "hasApplicationCode must be a boolean.",
    });
  }
  validateLocalizedText(
    value.architecturePattern,
    `${path}.architecturePattern`,
    issues,
  );
  validateStringList(value.languages, `${path}.languages`, issues, {
    unique: true,
  });
  validateStringList(value.frameworks, `${path}.frameworks`, issues, {
    unique: true,
  });
  validateStringList(value.apis, `${path}.apis`, issues, { unique: true });
  validateStringList(value.databases, `${path}.databases`, issues, {
    unique: true,
  });
  validateStringList(value.auth, `${path}.auth`, issues, { unique: true });
  validateStringList(value.stateManagement, `${path}.stateManagement`, issues, {
    unique: true,
  });
  validateStringList(value.automatedTests, `${path}.automatedTests`, issues, {
    unique: true,
  });
  return true;
}

function validateDevOpsMetadata(
  value: unknown,
  path: string,
  issues: ValidationIssue[],
): value is DevOpsMetadata {
  if (!isRecord(value)) {
    issues.push({
      path,
      code: "INVALID_DEVOPS_METADATA",
      message: "Expected devops metadata object.",
    });
    return false;
  }
  if (!isDevOpsMaturityLevel(value.maturity)) {
    issues.push({
      path: `${path}.maturity`,
      code: "INVALID_MATURITY",
      message: "Invalid DevOps maturity level.",
    });
  }
  validateStringList(value.ciCd, `${path}.ciCd`, issues, { unique: true });
  validateStringList(value.iac, `${path}.iac`, issues, { unique: true });
  validateStringList(
    value.containersAndOrchestration,
    `${path}.containersAndOrchestration`,
    issues,
    { unique: true },
  );
  validateStringList(value.authAndIdentity, `${path}.authAndIdentity`, issues, {
    unique: true,
  });
  validateStringList(value.observability, `${path}.observability`, issues, {
    unique: true,
  });
  validateStringList(
    value.securityAndSupplyChain,
    `${path}.securityAndSupplyChain`,
    issues,
    { unique: true },
  );
  validateStringList(value.networking, `${path}.networking`, issues, {
    unique: true,
  });
  return true;
}

function validateOptionalEvidencePath(
  value: unknown,
  path: string,
  issues: ValidationIssue[],
): void {
  if (value !== undefined && !isRepoRelativePath(value)) {
    issues.push({
      path,
      code: "INVALID_EVIDENCE_PATH",
      message: "evidencePath must be repository-relative.",
    });
  }
}

function validateAIAgentCapability(
  value: unknown,
  path: string,
  issues: ValidationIssue[],
): value is AIAgentCapability {
  if (!isRecord(value)) {
    issues.push({
      path,
      code: "INVALID_AI_AGENTS",
      message: "Expected agents capability object.",
    });
    return false;
  }
  if (!isAICapabilityStatus(value.status)) {
    issues.push({
      path: `${path}.status`,
      code: "INVALID_AI_STATUS",
      message: "Invalid AI capability status on agents.",
    });
  }
  validateStringList(
    value.orchestrationPatterns,
    `${path}.orchestrationPatterns`,
    issues,
    { unique: true },
  );
  validateStringList(value.toolsAndMcp, `${path}.toolsAndMcp`, issues, {
    unique: true,
  });
  validateStringList(value.memoryStrategy, `${path}.memoryStrategy`, issues, {
    unique: true,
  });
  validateStringList(value.humanInTheLoop, `${path}.humanInTheLoop`, issues, {
    unique: true,
  });
  validateStringList(
    value.failureAndRetryControls,
    `${path}.failureAndRetryControls`,
    issues,
    { unique: true },
  );
  validateOptionalEvidencePath(
    value.evidencePath,
    `${path}.evidencePath`,
    issues,
  );

  if (value.status === "verified") {
    const itemCount =
      (Array.isArray(value.orchestrationPatterns)
        ? value.orchestrationPatterns.length
        : 0) +
      (Array.isArray(value.toolsAndMcp) ? value.toolsAndMcp.length : 0) +
      (Array.isArray(value.memoryStrategy) ? value.memoryStrategy.length : 0) +
      (Array.isArray(value.humanInTheLoop) ? value.humanInTheLoop.length : 0) +
      (Array.isArray(value.failureAndRetryControls)
        ? value.failureAndRetryControls.length
        : 0);
    if (itemCount === 0) {
      issues.push({
        path,
        code: "UNSUPPORTED_VERIFIED_CLAIM",
        message:
          "Verified agents capability must document at least one verifiable control or pattern.",
      });
    }
  }
  return true;
}

function validateAIRagCapability(
  value: unknown,
  path: string,
  issues: ValidationIssue[],
): value is AIRagCapability {
  if (!isRecord(value)) {
    issues.push({
      path,
      code: "INVALID_AI_RAG",
      message: "Expected rag capability object.",
    });
    return false;
  }
  if (!isAICapabilityStatus(value.status)) {
    issues.push({
      path: `${path}.status`,
      code: "INVALID_AI_STATUS",
      message: "Invalid AI capability status on rag.",
    });
  }
  validateStringList(
    value.chunkingStrategy,
    `${path}.chunkingStrategy`,
    issues,
    { unique: true },
  );
  validateStringList(
    value.retrievalStrategy,
    `${path}.retrievalStrategy`,
    issues,
    { unique: true },
  );
  validateStringList(value.sources, `${path}.sources`, issues, {
    unique: true,
  });
  validateStringList(
    value.embeddingsAndIndexes,
    `${path}.embeddingsAndIndexes`,
    issues,
    { unique: true },
  );
  validateStringList(value.citations, `${path}.citations`, issues, {
    unique: true,
  });
  validateStringList(value.freshnessPolicy, `${path}.freshnessPolicy`, issues, {
    unique: true,
  });
  validateOptionalEvidencePath(
    value.evidencePath,
    `${path}.evidencePath`,
    issues,
  );

  if (value.status === "verified") {
    const itemCount =
      (Array.isArray(value.chunkingStrategy)
        ? value.chunkingStrategy.length
        : 0) +
      (Array.isArray(value.retrievalStrategy)
        ? value.retrievalStrategy.length
        : 0) +
      (Array.isArray(value.sources) ? value.sources.length : 0) +
      (Array.isArray(value.embeddingsAndIndexes)
        ? value.embeddingsAndIndexes.length
        : 0) +
      (Array.isArray(value.citations) ? value.citations.length : 0) +
      (Array.isArray(value.freshnessPolicy) ? value.freshnessPolicy.length : 0);
    if (itemCount === 0) {
      issues.push({
        path,
        code: "UNSUPPORTED_VERIFIED_CLAIM",
        message:
          "Verified rag capability must document at least one retrieval, chunking or source control.",
      });
    }
  }
  return true;
}

function validateAIEvaluationMetric(
  item: unknown,
  itemPath: string,
  seenKeys: Set<string>,
  issues: ValidationIssue[],
): item is AIEvaluationMetric {
  if (!isRecord(item)) {
    issues.push({
      path: itemPath,
      code: "INVALID_AI_METRIC_ITEM",
      message: "Expected AI evaluation metric object.",
    });
    return false;
  }
  if (!isNonEmptyString(item.key)) {
    issues.push({
      path: `${itemPath}.key`,
      code: "INVALID_METRIC_KEY",
      message: "Metric key must be a non-empty string.",
    });
  } else if (seenKeys.has(item.key)) {
    issues.push({
      path: `${itemPath}.key`,
      code: "DUPLICATE_METRIC_KEY",
      message: `Duplicate AI metric key "${item.key}".`,
    });
  } else {
    seenKeys.add(item.key);
  }

  validateLocalizedText(item.label, `${itemPath}.label`, issues);

  if (!isAIEvaluationMetricStatus(item.status)) {
    issues.push({
      path: `${itemPath}.status`,
      code: "INVALID_AI_METRIC_STATUS",
      message:
        'AI evaluation metric status must be "verified", "planned" or "not_applicable".',
    });
  } else if (item.status === "verified") {
    const valueType = typeof item.value;
    if (item.value === undefined) {
      issues.push({
        path: `${itemPath}.value`,
        code: "MISSING_VERIFIED_METRIC_VALUE",
        message: 'Verified AI metric must provide a concrete "value".',
      });
    } else if (
      valueType !== "number" &&
      valueType !== "string" &&
      valueType !== "boolean"
    ) {
      issues.push({
        path: `${itemPath}.value`,
        code: "INVALID_METRIC_VALUE",
        message: "Metric value must be number, string or boolean.",
      });
    } else if (valueType === "number" && !Number.isFinite(item.value)) {
      issues.push({
        path: `${itemPath}.value`,
        code: "NON_FINITE_NUMBER",
        message: "Numeric AI metric must be finite.",
      });
    }

    if (
      typeof item.source !== "string" ||
      !(METRIC_SOURCES as readonly string[]).includes(item.source)
    ) {
      issues.push({
        path: `${itemPath}.source`,
        code: "INVALID_METRIC_SOURCE",
        message: 'Verified AI metric must declare a valid "source".',
      });
    }
  } else {
    if (item.value !== undefined) {
      issues.push({
        path: `${itemPath}.value`,
        code: "UNVERIFIED_METRIC_VALUE",
        message:
          'Metrics with status "planned" or "not_applicable" must omit numeric/benchmark values.',
      });
    }
    if (
      item.source !== undefined &&
      (typeof item.source !== "string" ||
        !(METRIC_SOURCES as readonly string[]).includes(item.source))
    ) {
      issues.push({
        path: `${itemPath}.source`,
        code: "INVALID_METRIC_SOURCE",
        message: "Invalid AI metric source.",
      });
    }
  }

  if (item.unit !== undefined && !isNonEmptyString(item.unit)) {
    issues.push({
      path: `${itemPath}.unit`,
      code: "INVALID_STRING_ITEM",
      message: "Metric unit must be a non-empty string when present.",
    });
  }
  validateOptionalEvidencePath(
    item.evidencePath,
    `${itemPath}.evidencePath`,
    issues,
  );
  return true;
}

function validateAIEvaluationCapability(
  value: unknown,
  path: string,
  issues: ValidationIssue[],
): value is AIEvaluationCapability {
  if (!isRecord(value)) {
    issues.push({
      path,
      code: "INVALID_AI_EVALUATIONS",
      message: "Expected evaluations capability object.",
    });
    return false;
  }
  if (!isAICapabilityStatus(value.status)) {
    issues.push({
      path: `${path}.status`,
      code: "INVALID_AI_STATUS",
      message: "Invalid AI capability status on evaluations.",
    });
  }
  if (value.capturedPolicy !== "verified-only") {
    issues.push({
      path: `${path}.capturedPolicy`,
      code: "INVALID_AI_EVAL_POLICY",
      message: 'evaluations.capturedPolicy must be "verified-only".',
    });
  }
  validateStringList(
    value.suitesAndDatasets,
    `${path}.suitesAndDatasets`,
    issues,
    { unique: true },
  );
  validateStringList(
    value.ciRegressionGates,
    `${path}.ciRegressionGates`,
    issues,
    { unique: true },
  );

  let verifiedMetricCount = 0;
  if (!Array.isArray(value.verifiedMetrics)) {
    issues.push({
      path: `${path}.verifiedMetrics`,
      code: "INVALID_ARRAY",
      message: "Expected verifiedMetrics array.",
    });
  } else {
    const seenKeys = new Set<string>();
    value.verifiedMetrics.forEach((metric, index) => {
      validateAIEvaluationMetric(
        metric,
        `${path}.verifiedMetrics[${index}]`,
        seenKeys,
        issues,
      );
      if (isRecord(metric) && metric.status === "verified") {
        verifiedMetricCount += 1;
      }
    });
  }

  validateOptionalEvidencePath(
    value.evidencePath,
    `${path}.evidencePath`,
    issues,
  );

  if (value.status === "verified") {
    const suitesCount = Array.isArray(value.suitesAndDatasets)
      ? value.suitesAndDatasets.length
      : 0;
    const gatesCount = Array.isArray(value.ciRegressionGates)
      ? value.ciRegressionGates.length
      : 0;
    if (suitesCount + gatesCount + verifiedMetricCount === 0) {
      issues.push({
        path,
        code: "UNSUPPORTED_VERIFIED_CLAIM",
        message:
          "Verified evaluations capability must include at least one suite, CI gate or verified metric.",
      });
    }
  }
  return true;
}

function validateAIGuardrailsCapability(
  value: unknown,
  path: string,
  issues: ValidationIssue[],
): value is AIGuardrailsCapability {
  if (!isRecord(value)) {
    issues.push({
      path,
      code: "INVALID_AI_GUARDRAILS",
      message: "Expected guardrails capability object.",
    });
    return false;
  }
  if (!isAICapabilityStatus(value.status)) {
    issues.push({
      path: `${path}.status`,
      code: "INVALID_AI_STATUS",
      message: "Invalid AI capability status on guardrails.",
    });
  }
  validateStringList(
    value.inputOutputValidation,
    `${path}.inputOutputValidation`,
    issues,
    { unique: true },
  );
  validateStringList(
    value.piiAndSecretsControls,
    `${path}.piiAndSecretsControls`,
    issues,
    { unique: true },
  );
  validateStringList(
    value.promptInjectionDefenses,
    `${path}.promptInjectionDefenses`,
    issues,
    { unique: true },
  );
  validateStringList(
    value.costAndTokenLimits,
    `${path}.costAndTokenLimits`,
    issues,
    { unique: true },
  );
  validateStringList(
    value.deterministicFallback,
    `${path}.deterministicFallback`,
    issues,
    { unique: true },
  );
  validateOptionalEvidencePath(
    value.evidencePath,
    `${path}.evidencePath`,
    issues,
  );

  if (value.status === "verified") {
    const itemCount =
      (Array.isArray(value.inputOutputValidation)
        ? value.inputOutputValidation.length
        : 0) +
      (Array.isArray(value.piiAndSecretsControls)
        ? value.piiAndSecretsControls.length
        : 0) +
      (Array.isArray(value.promptInjectionDefenses)
        ? value.promptInjectionDefenses.length
        : 0) +
      (Array.isArray(value.costAndTokenLimits)
        ? value.costAndTokenLimits.length
        : 0) +
      (Array.isArray(value.deterministicFallback)
        ? value.deterministicFallback.length
        : 0);
    if (itemCount === 0) {
      issues.push({
        path,
        code: "UNSUPPORTED_VERIFIED_CLAIM",
        message:
          "Verified guardrails capability must document at least one active control.",
      });
    }
  }
  return true;
}

function validateAILLMOpsCapability(
  value: unknown,
  path: string,
  issues: ValidationIssue[],
): value is AILLMOpsCapability {
  if (!isRecord(value)) {
    issues.push({
      path,
      code: "INVALID_AI_LLMOPS",
      message: "Expected llmops capability object.",
    });
    return false;
  }
  if (!isAICapabilityStatus(value.status)) {
    issues.push({
      path: `${path}.status`,
      code: "INVALID_AI_STATUS",
      message: "Invalid AI capability status on llmops.",
    });
  }
  validateStringList(
    value.tracingAndObservability,
    `${path}.tracingAndObservability`,
    issues,
    { unique: true },
  );
  validateStringList(
    value.promptAndModelVersioning,
    `${path}.promptAndModelVersioning`,
    issues,
    { unique: true },
  );
  validateStringList(
    value.rollbackStrategy,
    `${path}.rollbackStrategy`,
    issues,
    { unique: true },
  );
  validateOptionalEvidencePath(
    value.evidencePath,
    `${path}.evidencePath`,
    issues,
  );

  if (value.status === "verified") {
    const itemCount =
      (Array.isArray(value.tracingAndObservability)
        ? value.tracingAndObservability.length
        : 0) +
      (Array.isArray(value.promptAndModelVersioning)
        ? value.promptAndModelVersioning.length
        : 0) +
      (Array.isArray(value.rollbackStrategy)
        ? value.rollbackStrategy.length
        : 0);
    if (itemCount === 0) {
      issues.push({
        path,
        code: "UNSUPPORTED_VERIFIED_CLAIM",
        message:
          "Verified llmops capability must document at least one operational control.",
      });
    }
  }
  return true;
}

function validateAICapabilityProfileInto(
  value: unknown,
  path: string,
  issues: ValidationIssue[],
): value is AICapabilityProfile {
  if (!isRecord(value)) {
    issues.push({
      path,
      code: "INVALID_AI_PROFILE",
      message: "Expected aiMetadata capability profile object.",
    });
    return false;
  }

  if (!isAICapabilityStatus(value.overallStatus)) {
    issues.push({
      path: `${path}.overallStatus`,
      code: "INVALID_AI_STATUS",
      message: "Invalid overall AI capability status.",
    });
  }
  validateLocalizedText(value.summary, `${path}.summary`, issues);
  validateEnumList(
    value.activeLayers,
    `${path}.activeLayers`,
    isAILayer,
    issues,
    0,
  );

  validateAIAgentCapability(value.agents, `${path}.agents`, issues);
  validateAIRagCapability(value.rag, `${path}.rag`, issues);
  validateAIEvaluationCapability(
    value.evaluations,
    `${path}.evaluations`,
    issues,
  );
  validateAIGuardrailsCapability(
    value.guardrails,
    `${path}.guardrails`,
    issues,
  );
  validateAILLMOpsCapability(value.llmops, `${path}.llmops`, issues);

  const pillarStatuses: Partial<Record<AILayer, AICapabilityStatus>> = {};
  for (const layer of AI_LAYERS) {
    const block = value[layer];
    if (isRecord(block) && isAICapabilityStatus(block.status)) {
      pillarStatuses[layer] = block.status;
    }
  }

  if (Array.isArray(value.activeLayers)) {
    value.activeLayers.forEach((layer, index) => {
      if (!isAILayer(layer)) return;
      const status = pillarStatuses[layer];
      if (status !== "verified" && status !== "partial") {
        issues.push({
          path: `${path}.activeLayers[${index}]`,
          code: "INCONSISTENT_ACTIVE_LAYER",
          message: `Active layer "${layer}" must have status "verified" or "partial".`,
        });
      }
    });
  }

  if (value.overallStatus === "none") {
    const hasActive =
      (Array.isArray(value.activeLayers) && value.activeLayers.length > 0) ||
      Object.values(pillarStatuses).some(
        (status) => status === "verified" || status === "partial",
      );
    if (hasActive) {
      issues.push({
        path: `${path}.overallStatus`,
        code: "INCONSISTENT_AI_OVERALL_STATUS",
        message:
          'overallStatus "none" cannot have active, verified or partial AI layers.',
      });
    }
  } else if (value.overallStatus === "verified") {
    const hasVerifiedPillar = Object.values(pillarStatuses).some(
      (status) => status === "verified",
    );
    if (!hasVerifiedPillar) {
      issues.push({
        path: `${path}.overallStatus`,
        code: "INCONSISTENT_AI_OVERALL_STATUS",
        message:
          'overallStatus "verified" requires at least one verified AI layer.',
      });
    }
  }

  return true;
}

export function validateAICapabilityProfile(
  input: unknown,
  rootPath = "aiMetadata",
): ValidationResult<AICapabilityProfile> {
  const issues: ValidationIssue[] = [];
  validateAICapabilityProfileInto(input, rootPath, issues);
  if (issues.length > 0) {
    return { ok: false, issues };
  }
  return { ok: true, data: input as AICapabilityProfile, issues: [] };
}

export function isValidAICapabilityProfile(
  input: unknown,
): input is AICapabilityProfile {
  return validateAICapabilityProfile(input).ok;
}

function sanitizeStringArray(raw: unknown): readonly string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of raw) {
    if (!isNonEmptyString(item)) continue;
    const issues: ValidationIssue[] = [];
    checkHouseStyle(item, "item", issues);
    if (issues.length > 0) continue;
    const trimmed = item.trim();
    const key = trimmed.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(trimmed);
  }
  return result;
}

function sanitizeEvidencePath(raw: unknown): string | undefined {
  return isRepoRelativePath(raw) ? raw : undefined;
}

function sanitizeLocalizedTextWithFallback(
  raw: unknown,
  fallback: LocalizedText,
): LocalizedText {
  const issues: ValidationIssue[] = [];
  if (validateLocalizedText(raw, "summary", issues) && issues.length === 0) {
    return {
      "pt-BR": raw["pt-BR"].trim(),
      "en-US": raw["en-US"].trim(),
    };
  }
  return fallback;
}

function sanitizeAIEvaluationMetrics(
  raw: unknown,
): readonly AIEvaluationMetric[] {
  if (!Array.isArray(raw)) return [];
  const seenKeys = new Set<string>();
  const valid: AIEvaluationMetric[] = [];
  raw.forEach((entry, index) => {
    const entryIssues: ValidationIssue[] = [];
    const localKeys = new Set(seenKeys);
    validateAIEvaluationMetric(
      entry,
      `verifiedMetrics[${index}]`,
      localKeys,
      entryIssues,
    );
    if (
      entryIssues.length === 0 &&
      isRecord(entry) &&
      isNonEmptyString(entry.key)
    ) {
      seenKeys.add(entry.key);
      valid.push(entry as AIEvaluationMetric);
    }
  });
  return valid;
}

function downgradeUnsupportedVerified(
  status: AICapabilityStatus,
  hasEvidenceItems: boolean,
): AICapabilityStatus {
  if (status === "verified" && !hasEvidenceItems) return "planned";
  return status;
}

/**
 * Normalizes an untrusted, partial or malformed AI capability profile into a
 * schema-compliant AICapabilityProfile with deterministic defaults and
 * reported validation issues.
 */
export function normalizeAICapabilityProfile(
  raw: unknown,
): NormalizedAIProfileResult {
  if (raw === undefined || raw === null) {
    return {
      profile: createDefaultAICapabilityProfile(),
      fallbackUsed: false,
      issues: [],
    };
  }

  const strict = validateAICapabilityProfile(raw);
  if (strict.ok) {
    return {
      profile: strict.data,
      fallbackUsed: false,
      issues: [],
    };
  }

  if (!isRecord(raw)) {
    return {
      profile: createDefaultAICapabilityProfile(),
      fallbackUsed: true,
      issues: strict.issues,
    };
  }

  const rawAgents = isRecord(raw.agents) ? raw.agents : {};
  const agentsOrchestration = sanitizeStringArray(
    rawAgents.orchestrationPatterns,
  );
  const agentsTools = sanitizeStringArray(rawAgents.toolsAndMcp);
  const agentsMemory = sanitizeStringArray(rawAgents.memoryStrategy);
  const agentsHitl = sanitizeStringArray(rawAgents.humanInTheLoop);
  const agentsRetries = sanitizeStringArray(rawAgents.failureAndRetryControls);
  const agentsEvidence = sanitizeEvidencePath(rawAgents.evidencePath);
  const agentsStatus = downgradeUnsupportedVerified(
    isAICapabilityStatus(rawAgents.status) ? rawAgents.status : "none",
    agentsOrchestration.length +
      agentsTools.length +
      agentsMemory.length +
      agentsHitl.length +
      agentsRetries.length >
      0,
  );
  const agents: AIAgentCapability = {
    status: agentsStatus,
    orchestrationPatterns: agentsOrchestration,
    toolsAndMcp: agentsTools,
    memoryStrategy: agentsMemory,
    humanInTheLoop: agentsHitl,
    failureAndRetryControls: agentsRetries,
    ...(agentsEvidence ? { evidencePath: agentsEvidence } : {}),
  };

  const rawRag = isRecord(raw.rag) ? raw.rag : {};
  const ragChunking = sanitizeStringArray(rawRag.chunkingStrategy);
  const ragRetrieval = sanitizeStringArray(rawRag.retrievalStrategy);
  const ragSources = sanitizeStringArray(rawRag.sources);
  const ragEmbeddings = sanitizeStringArray(rawRag.embeddingsAndIndexes);
  const ragCitations = sanitizeStringArray(rawRag.citations);
  const ragFreshness = sanitizeStringArray(rawRag.freshnessPolicy);
  const ragEvidence = sanitizeEvidencePath(rawRag.evidencePath);
  const ragStatus = downgradeUnsupportedVerified(
    isAICapabilityStatus(rawRag.status) ? rawRag.status : "none",
    ragChunking.length +
      ragRetrieval.length +
      ragSources.length +
      ragEmbeddings.length +
      ragCitations.length +
      ragFreshness.length >
      0,
  );
  const rag: AIRagCapability = {
    status: ragStatus,
    chunkingStrategy: ragChunking,
    retrievalStrategy: ragRetrieval,
    sources: ragSources,
    embeddingsAndIndexes: ragEmbeddings,
    citations: ragCitations,
    freshnessPolicy: ragFreshness,
    ...(ragEvidence ? { evidencePath: ragEvidence } : {}),
  };

  const rawEvaluations = isRecord(raw.evaluations) ? raw.evaluations : {};
  const evalSuites = sanitizeStringArray(rawEvaluations.suitesAndDatasets);
  const evalGates = sanitizeStringArray(rawEvaluations.ciRegressionGates);
  const evalMetrics = sanitizeAIEvaluationMetrics(
    rawEvaluations.verifiedMetrics,
  );
  const evalEvidence = sanitizeEvidencePath(rawEvaluations.evidencePath);
  const evalVerifiedCount = evalMetrics.filter(
    (metric) => metric.status === "verified",
  ).length;
  const evalStatus = downgradeUnsupportedVerified(
    isAICapabilityStatus(rawEvaluations.status)
      ? rawEvaluations.status
      : "none",
    evalSuites.length + evalGates.length + evalVerifiedCount > 0,
  );
  const evaluations: AIEvaluationCapability = {
    status: evalStatus,
    capturedPolicy: "verified-only",
    suitesAndDatasets: evalSuites,
    verifiedMetrics: evalMetrics,
    ciRegressionGates: evalGates,
    ...(evalEvidence ? { evidencePath: evalEvidence } : {}),
  };

  const rawGuardrails = isRecord(raw.guardrails) ? raw.guardrails : {};
  const guardIo = sanitizeStringArray(rawGuardrails.inputOutputValidation);
  const guardPii = sanitizeStringArray(rawGuardrails.piiAndSecretsControls);
  const guardInjection = sanitizeStringArray(
    rawGuardrails.promptInjectionDefenses,
  );
  const guardCost = sanitizeStringArray(rawGuardrails.costAndTokenLimits);
  const guardFallback = sanitizeStringArray(
    rawGuardrails.deterministicFallback,
  );
  const guardEvidence = sanitizeEvidencePath(rawGuardrails.evidencePath);
  const guardStatus = downgradeUnsupportedVerified(
    isAICapabilityStatus(rawGuardrails.status) ? rawGuardrails.status : "none",
    guardIo.length +
      guardPii.length +
      guardInjection.length +
      guardCost.length +
      guardFallback.length >
      0,
  );
  const guardrails: AIGuardrailsCapability = {
    status: guardStatus,
    inputOutputValidation: guardIo,
    piiAndSecretsControls: guardPii,
    promptInjectionDefenses: guardInjection,
    costAndTokenLimits: guardCost,
    deterministicFallback: guardFallback,
    ...(guardEvidence ? { evidencePath: guardEvidence } : {}),
  };

  const rawLlmops = isRecord(raw.llmops) ? raw.llmops : {};
  const llmTracing = sanitizeStringArray(rawLlmops.tracingAndObservability);
  const llmVersioning = sanitizeStringArray(rawLlmops.promptAndModelVersioning);
  const llmRollback = sanitizeStringArray(rawLlmops.rollbackStrategy);
  const llmEvidence = sanitizeEvidencePath(rawLlmops.evidencePath);
  const llmStatus = downgradeUnsupportedVerified(
    isAICapabilityStatus(rawLlmops.status) ? rawLlmops.status : "none",
    llmTracing.length + llmVersioning.length + llmRollback.length > 0,
  );
  const llmops: AILLMOpsCapability = {
    status: llmStatus,
    tracingAndObservability: llmTracing,
    promptAndModelVersioning: llmVersioning,
    rollbackStrategy: llmRollback,
    ...(llmEvidence ? { evidencePath: llmEvidence } : {}),
  };

  const pillars: Record<AILayer, { readonly status: AICapabilityStatus }> = {
    agents,
    rag,
    evaluations,
    guardrails,
    llmops,
  };

  const activeLayers: AILayer[] = AI_LAYERS.filter(
    (layer) =>
      pillars[layer].status === "verified" ||
      pillars[layer].status === "partial",
  );

  const statuses = AI_LAYERS.map((layer) => pillars[layer].status);
  const hasVerified = statuses.includes("verified");
  const hasPartial = statuses.includes("partial");
  const hasPlanned = statuses.includes("planned");

  let overallStatus: AICapabilityStatus;
  if (isAICapabilityStatus(raw.overallStatus)) {
    if (raw.overallStatus === "verified" && hasVerified) {
      overallStatus = "verified";
    } else if (raw.overallStatus === "partial" && (hasVerified || hasPartial)) {
      overallStatus = "partial";
    } else if (raw.overallStatus === "planned" && !hasVerified && !hasPartial) {
      overallStatus = "planned";
    } else if (
      raw.overallStatus === "none" &&
      !hasVerified &&
      !hasPartial &&
      !hasPlanned
    ) {
      overallStatus = "none";
    } else if (hasVerified) {
      overallStatus = hasPartial || hasPlanned ? "partial" : "verified";
    } else if (hasPartial) {
      overallStatus = "partial";
    } else if (hasPlanned) {
      overallStatus = "planned";
    } else {
      overallStatus = "none";
    }
  } else if (hasVerified) {
    overallStatus = "verified";
  } else if (hasPartial) {
    overallStatus = "partial";
  } else if (hasPlanned) {
    overallStatus = "planned";
  } else {
    overallStatus = "none";
  }

  const profile: AICapabilityProfile = {
    overallStatus,
    summary: sanitizeLocalizedTextWithFallback(raw.summary, DEFAULT_AI_SUMMARY),
    activeLayers,
    agents,
    rag,
    evaluations,
    guardrails,
    llmops,
  };

  return {
    profile,
    fallbackUsed: true,
    issues: strict.issues,
  };
}

function validateCaseStudyRef(
  value: unknown,
  path: string,
  expectedSlug: unknown,
  issues: ValidationIssue[],
): value is CaseStudyRef {
  if (!isRecord(value)) {
    issues.push({
      path,
      code: "INVALID_CASE_STUDY_REF",
      message: "Expected caseStudyRef object.",
    });
    return false;
  }
  if (!isNonEmptyString(value.slug) || !SLUG_PATTERN.test(value.slug)) {
    issues.push({
      path: `${path}.slug`,
      code: "INVALID_SLUG",
      message: "caseStudyRef.slug must be URL-safe.",
    });
  } else if (expectedSlug && value.slug !== expectedSlug) {
    issues.push({
      path: `${path}.slug`,
      code: "SLUG_MISMATCH",
      message: "caseStudyRef.slug must match project.slug.",
    });
  }
  if (!isNonEmptyString(value.shortTitle) || value.shortTitle.length > 12) {
    issues.push({
      path: `${path}.shortTitle`,
      code: "INVALID_SHORT_TITLE",
      message: "shortTitle must be 1..12 characters.",
    });
  }
  if (!isRecord(value.paths)) {
    issues.push({
      path: `${path}.paths`,
      code: "INVALID_PATHS",
      message: "Expected localized paths map.",
    });
  } else {
    if (
      !isNonEmptyString(value.paths["pt-BR"]) ||
      !value.paths["pt-BR"].startsWith("/projects/") ||
      !value.paths["pt-BR"].endsWith("/")
    ) {
      issues.push({
        path: `${path}.paths.pt-BR`,
        code: "INVALID_ROUTE",
        message: "pt-BR case path must match /projects/<slug>/.",
      });
    }
    if (
      !isNonEmptyString(value.paths["en-US"]) ||
      !value.paths["en-US"].startsWith("/en/projects/") ||
      !value.paths["en-US"].endsWith("/")
    ) {
      issues.push({
        path: `${path}.paths.en-US`,
        code: "INVALID_ROUTE",
        message: "en-US case path must match /en/projects/<slug>/.",
      });
    }
  }
  if (
    !isNonEmptyString(value.repository) ||
    !GITHUB_REPO_PATTERN.test(value.repository)
  ) {
    issues.push({
      path: `${path}.repository`,
      code: "INVALID_REPOSITORY_URL",
      message: "repository must be a valid GitHub HTTPS repository URL.",
    });
  }
  for (const field of [
    "decisionCount",
    "tradeoffCount",
    "failureModeCount",
    "evidenceCount",
  ] as const) {
    const count = value[field];
    if (typeof count !== "number" || !Number.isInteger(count) || count < 0) {
      issues.push({
        path: `${path}.${field}`,
        code: "INVALID_COUNT",
        message: `${field} must be a non-negative integer.`,
      });
    }
  }

  return true;
}

export function validateProject(
  input: unknown,
  rootPath = "project",
): ValidationResult<Project> {
  const issues: ValidationIssue[] = [];

  if (!isRecord(input)) {
    return {
      ok: false,
      issues: [
        {
          path: rootPath,
          code: "INVALID_OBJECT",
          message: "Project must be a plain object.",
        },
      ],
    };
  }

  if (!isNonEmptyString(input.id) || !SLUG_PATTERN.test(input.id)) {
    issues.push({
      path: `${rootPath}.id`,
      code: "INVALID_ID",
      message: "Project id must be a URL-safe slug.",
    });
  }
  if (!isNonEmptyString(input.slug) || !SLUG_PATTERN.test(input.slug)) {
    issues.push({
      path: `${rootPath}.slug`,
      code: "INVALID_SLUG",
      message: "Project slug must be URL-safe.",
    });
  }
  if (!isNonEmptyString(input.shortTitle) || input.shortTitle.length > 12) {
    issues.push({
      path: `${rootPath}.shortTitle`,
      code: "INVALID_SHORT_TITLE",
      message: "shortTitle must be 1..12 characters.",
    });
  }

  validateLocalizedText(input.title, `${rootPath}.title`, issues);
  validateLocalizedText(input.summary, `${rootPath}.summary`, issues);
  validateLocalizedText(input.problem, `${rootPath}.problem`, issues);
  validateLocalizedText(input.proves, `${rootPath}.proves`, issues);

  if (
    !isNonEmptyString(input.repository) ||
    !GITHUB_REPO_PATTERN.test(input.repository)
  ) {
    issues.push({
      path: `${rootPath}.repository`,
      code: "INVALID_REPOSITORY_URL",
      message: "repository must be a valid GitHub repository URL.",
    });
  }
  if (typeof input.featured !== "boolean") {
    issues.push({
      path: `${rootPath}.featured`,
      code: "INVALID_BOOLEAN",
      message: "featured must be a boolean.",
    });
  }
  if (
    !isNonEmptyString(input.updatedAt) ||
    !YEAR_MONTH_PATTERN.test(input.updatedAt)
  ) {
    issues.push({
      path: `${rootPath}.updatedAt`,
      code: "INVALID_YEAR_MONTH",
      message: 'updatedAt must match "YYYY-MM".',
    });
  }
  if (
    typeof input.complexityScore !== "number" ||
    !Number.isInteger(input.complexityScore) ||
    input.complexityScore < 1 ||
    input.complexityScore > 5
  ) {
    issues.push({
      path: `${rootPath}.complexityScore`,
      code: "INVALID_COMPLEXITY",
      message: "complexityScore must be an integer from 1 to 5.",
    });
  }
  if (
    typeof input.roleFitScore !== "number" ||
    !Number.isFinite(input.roleFitScore) ||
    input.roleFitScore < 0 ||
    input.roleFitScore > 100
  ) {
    issues.push({
      path: `${rootPath}.roleFitScore`,
      code: "INVALID_ROLE_FIT_SCORE",
      message: "roleFitScore must be a number between 0 and 100.",
    });
  }
  if (!isProjectDomain(input.domain)) {
    issues.push({
      path: `${rootPath}.domain`,
      code: "INVALID_DOMAIN",
      message: "Invalid project domain.",
    });
  }

  validateEnumList(
    input.stackLayers,
    `${rootPath}.stackLayers`,
    isStackLayer,
    issues,
    1,
  );
  validateEnumList(
    input.roleTags,
    `${rootPath}.roleTags`,
    isRoleAlignmentTag,
    issues,
    1,
  );
  validateStringList(input.stack, `${rootPath}.stack`, issues, {
    minLength: 1,
    unique: true,
  });

  validateFullstackMetadata(input.fullstack, `${rootPath}.fullstack`, issues);
  validateDevOpsMetadata(input.devops, `${rootPath}.devops`, issues);

  if (input.aiMetadata !== undefined) {
    validateAICapabilityProfileInto(
      input.aiMetadata,
      `${rootPath}.aiMetadata`,
      issues,
    );
  }

  if (!Array.isArray(input.tradeoffs) || input.tradeoffs.length < 1) {
    issues.push({
      path: `${rootPath}.tradeoffs`,
      code: "EMPTY_TRADEOFFS",
      message: "Project must document at least one architecture trade-off.",
    });
  } else {
    const tradeoffIds = new Set<string>();
    input.tradeoffs.forEach((item, index) => {
      validateTradeoff(item, `${rootPath}.tradeoffs[${index}]`, issues);
      if (isRecord(item) && isNonEmptyString(item.id)) {
        if (tradeoffIds.has(item.id)) {
          issues.push({
            path: `${rootPath}.tradeoffs[${index}].id`,
            code: "DUPLICATE_TRADEOFF_ID",
            message: `Duplicate trade-off id "${item.id}".`,
          });
        }
        tradeoffIds.add(item.id);
      }
    });
  }

  validateDeploymentProof(
    input.deploymentProof,
    `${rootPath}.deploymentProof`,
    issues,
  );
  validateMetrics(input.metrics, `${rootPath}.metrics`, issues);
  validateCaseStudyRef(
    input.caseStudyRef,
    `${rootPath}.caseStudyRef`,
    input.slug,
    issues,
  );

  if (issues.length > 0) {
    return { ok: false, issues };
  }

  return { ok: true, data: input as Project, issues: [] };
}

export function isValidProject(input: unknown): input is Project {
  return validateProject(input).ok;
}

export function validateProjectCatalog(
  input: unknown,
): ValidationResult<readonly Project[]> {
  if (!Array.isArray(input)) {
    return {
      ok: false,
      issues: [
        {
          path: "projects",
          code: "INVALID_CATALOG",
          message: "Project catalog must be an array.",
        },
      ],
    };
  }

  const issues: ValidationIssue[] = [];
  const seenIds = new Set<string>();
  const seenSlugs = new Set<string>();

  input.forEach((item, index) => {
    const itemPath = `projects[${index}]`;
    const result = validateProject(item, itemPath);
    if (!result.ok) {
      issues.push(...result.issues);
    }
    if (isRecord(item)) {
      if (isNonEmptyString(item.id)) {
        if (seenIds.has(item.id)) {
          issues.push({
            path: `${itemPath}.id`,
            code: "DUPLICATE_ID",
            message: `Duplicate project id "${item.id}".`,
          });
        }
        seenIds.add(item.id);
      }
      if (isNonEmptyString(item.slug)) {
        if (seenSlugs.has(item.slug)) {
          issues.push({
            path: `${itemPath}.slug`,
            code: "DUPLICATE_SLUG",
            message: `Duplicate project slug "${item.slug}".`,
          });
        }
        seenSlugs.add(item.slug);
      }
    }
  });

  if (issues.length > 0) {
    return { ok: false, issues };
  }

  return { ok: true, data: input as readonly Project[], issues: [] };
}

/**
 * Normalizes an untrusted catalog payload with deterministic deduplication and
 * safe fallback when data is malformed or completely invalid.
 */
export function normalizeProjectCatalog(
  raw: unknown,
  fallback: readonly Project[] = [],
): NormalizedCatalogResult {
  if (!Array.isArray(raw)) {
    return {
      projects: fallback,
      droppedCount: 0,
      fallbackUsed: fallback.length > 0,
      issues: [
        {
          path: "projects",
          code: "INVALID_CATALOG",
          message: "Expected array payload; using fallback catalog.",
        },
      ],
    };
  }

  const issues: ValidationIssue[] = [];
  const validProjects: Project[] = [];
  const seenSlugs = new Set<string>();
  let droppedCount = 0;

  raw.forEach((item, index) => {
    const itemPath = `projects[${index}]`;
    const result = validateProject(item, itemPath);
    let candidate: Project | null = null;

    if (result.ok) {
      candidate =
        result.data.aiMetadata === undefined
          ? { ...result.data, aiMetadata: createDefaultAICapabilityProfile() }
          : result.data;
    } else if (isRecord(item) && item.aiMetadata !== undefined) {
      const { aiMetadata: rawAI, ...baseCandidate } = item;
      const baseResult = validateProject(baseCandidate, itemPath);
      if (baseResult.ok) {
        const normalizedAI = normalizeAICapabilityProfile(rawAI);
        issues.push(
          ...normalizedAI.issues.map((issue) => ({
            ...issue,
            path: `${itemPath}.${issue.path}`,
          })),
        );
        candidate = {
          ...baseResult.data,
          aiMetadata: normalizedAI.profile,
        };
      } else {
        droppedCount += 1;
        issues.push(...result.issues);
        return;
      }
    } else {
      droppedCount += 1;
      issues.push(...result.issues);
      return;
    }

    if (seenSlugs.has(candidate.slug)) {
      droppedCount += 1;
      issues.push({
        path: `${itemPath}.slug`,
        code: "DUPLICATE_SLUG",
        message: `Dropped duplicate project slug "${candidate.slug}".`,
      });
      return;
    }
    seenSlugs.add(candidate.slug);
    validProjects.push(candidate);
  });

  if (validProjects.length === 0 && raw.length > 0 && fallback.length > 0) {
    return {
      projects: fallback,
      droppedCount,
      fallbackUsed: true,
      issues,
    };
  }

  return {
    projects: validProjects,
    droppedCount,
    fallbackUsed: false,
    issues,
  };
}

/**
 * Canonical JSON Schema (Draft 2020-12) exported for CI verification, external
 * tooling and Codex integration contracts.
 */
export const PORTFOLIO_JSON_SCHEMA = {
  $schema: "https://json-schema.org/draft/2020-12/schema",
  $id: "https://daviddevd.github.io/pauloramos.github.io/data/portfolio.schema.json",
  title: "Portfolio Fullstack + DevOps Manifest",
  type: "object",
  additionalProperties: false,
  required: ["schemaVersion", "positioning", "projects", "summary"],
  properties: {
    schemaVersion: { const: "1.0.0" },
    positioning: {
      type: "object",
      additionalProperties: false,
      required: ["targetTrack", "headline", "valueProposition", "corePillars"],
      properties: {
        targetTrack: { const: "fullstack-devops" },
        headline: { $ref: "#/$defs/LocalizedText" },
        valueProposition: { $ref: "#/$defs/LocalizedText" },
        corePillars: {
          type: "array",
          minItems: 1,
          items: {
            type: "object",
            additionalProperties: false,
            required: ["id", "label"],
            properties: {
              id: { $ref: "#/$defs/StackLayer" },
              label: { $ref: "#/$defs/LocalizedText" },
            },
          },
        },
      },
    },
    projects: {
      type: "array",
      items: { $ref: "#/$defs/Project" },
    },
    summary: {
      type: "object",
      required: [
        "totalProjects",
        "matchingProjects",
        "countByLayer",
        "countByDomain",
        "countByMaturity",
        "fullstackCapableCount",
        "ciCdAutomatedCount",
        "supplyChainHardenedCount",
        "observabilityEnabledCount",
        "availableStackTerms",
        "capabilityMatrix",
        "aiSummary",
      ],
      properties: {
        aiSummary: { $ref: "#/$defs/AIDistributionSummary" },
      },
    },
  },
  $defs: {
    LocalizedText: {
      type: "object",
      additionalProperties: false,
      required: ["pt-BR", "en-US"],
      properties: {
        "pt-BR": { type: "string", minLength: 1 },
        "en-US": { type: "string", minLength: 1 },
      },
    },
    StackLayer: {
      type: "string",
      enum: [...STACK_LAYERS],
    },
    ProjectDomain: {
      type: "string",
      enum: [...PROJECT_DOMAINS],
    },
    DevOpsMaturityLevel: {
      type: "string",
      enum: [...DEVOPS_MATURITY_LEVELS],
    },
    RoleAlignmentTag: {
      type: "string",
      enum: [...ROLE_ALIGNMENT_TAGS],
    },
    AILayer: {
      type: "string",
      enum: [...AI_LAYERS],
    },
    AICapabilityStatus: {
      type: "string",
      enum: [...AI_CAPABILITY_STATUSES],
    },
    AIEvaluationMetricStatus: {
      type: "string",
      enum: [...AI_EVALUATION_METRIC_STATUSES],
    },
    AIEvaluationMetric: {
      type: "object",
      additionalProperties: false,
      required: ["key", "label", "status"],
      properties: {
        key: { type: "string", minLength: 1 },
        label: { $ref: "#/$defs/LocalizedText" },
        status: { $ref: "#/$defs/AIEvaluationMetricStatus" },
        value: { type: ["number", "string", "boolean"] },
        unit: { type: "string", minLength: 1 },
        source: { type: "string", enum: [...METRIC_SOURCES] },
        evidencePath: { type: "string", minLength: 1 },
      },
    },
    AIAgentCapability: {
      type: "object",
      additionalProperties: false,
      required: [
        "status",
        "orchestrationPatterns",
        "toolsAndMcp",
        "memoryStrategy",
        "humanInTheLoop",
        "failureAndRetryControls",
      ],
      properties: {
        status: { $ref: "#/$defs/AICapabilityStatus" },
        orchestrationPatterns: {
          type: "array",
          uniqueItems: true,
          items: { type: "string", minLength: 1 },
        },
        toolsAndMcp: {
          type: "array",
          uniqueItems: true,
          items: { type: "string", minLength: 1 },
        },
        memoryStrategy: {
          type: "array",
          uniqueItems: true,
          items: { type: "string", minLength: 1 },
        },
        humanInTheLoop: {
          type: "array",
          uniqueItems: true,
          items: { type: "string", minLength: 1 },
        },
        failureAndRetryControls: {
          type: "array",
          uniqueItems: true,
          items: { type: "string", minLength: 1 },
        },
        evidencePath: { type: "string", minLength: 1 },
      },
    },
    AIRagCapability: {
      type: "object",
      additionalProperties: false,
      required: [
        "status",
        "chunkingStrategy",
        "retrievalStrategy",
        "sources",
        "embeddingsAndIndexes",
        "citations",
        "freshnessPolicy",
      ],
      properties: {
        status: { $ref: "#/$defs/AICapabilityStatus" },
        chunkingStrategy: {
          type: "array",
          uniqueItems: true,
          items: { type: "string", minLength: 1 },
        },
        retrievalStrategy: {
          type: "array",
          uniqueItems: true,
          items: { type: "string", minLength: 1 },
        },
        sources: {
          type: "array",
          uniqueItems: true,
          items: { type: "string", minLength: 1 },
        },
        embeddingsAndIndexes: {
          type: "array",
          uniqueItems: true,
          items: { type: "string", minLength: 1 },
        },
        citations: {
          type: "array",
          uniqueItems: true,
          items: { type: "string", minLength: 1 },
        },
        freshnessPolicy: {
          type: "array",
          uniqueItems: true,
          items: { type: "string", minLength: 1 },
        },
        evidencePath: { type: "string", minLength: 1 },
      },
    },
    AIEvaluationCapability: {
      type: "object",
      additionalProperties: false,
      required: [
        "status",
        "capturedPolicy",
        "suitesAndDatasets",
        "verifiedMetrics",
        "ciRegressionGates",
      ],
      properties: {
        status: { $ref: "#/$defs/AICapabilityStatus" },
        capturedPolicy: { const: "verified-only" },
        suitesAndDatasets: {
          type: "array",
          uniqueItems: true,
          items: { type: "string", minLength: 1 },
        },
        verifiedMetrics: {
          type: "array",
          items: { $ref: "#/$defs/AIEvaluationMetric" },
        },
        ciRegressionGates: {
          type: "array",
          uniqueItems: true,
          items: { type: "string", minLength: 1 },
        },
        evidencePath: { type: "string", minLength: 1 },
      },
    },
    AIGuardrailsCapability: {
      type: "object",
      additionalProperties: false,
      required: [
        "status",
        "inputOutputValidation",
        "piiAndSecretsControls",
        "promptInjectionDefenses",
        "costAndTokenLimits",
        "deterministicFallback",
      ],
      properties: {
        status: { $ref: "#/$defs/AICapabilityStatus" },
        inputOutputValidation: {
          type: "array",
          uniqueItems: true,
          items: { type: "string", minLength: 1 },
        },
        piiAndSecretsControls: {
          type: "array",
          uniqueItems: true,
          items: { type: "string", minLength: 1 },
        },
        promptInjectionDefenses: {
          type: "array",
          uniqueItems: true,
          items: { type: "string", minLength: 1 },
        },
        costAndTokenLimits: {
          type: "array",
          uniqueItems: true,
          items: { type: "string", minLength: 1 },
        },
        deterministicFallback: {
          type: "array",
          uniqueItems: true,
          items: { type: "string", minLength: 1 },
        },
        evidencePath: { type: "string", minLength: 1 },
      },
    },
    AILLMOpsCapability: {
      type: "object",
      additionalProperties: false,
      required: [
        "status",
        "tracingAndObservability",
        "promptAndModelVersioning",
        "rollbackStrategy",
      ],
      properties: {
        status: { $ref: "#/$defs/AICapabilityStatus" },
        tracingAndObservability: {
          type: "array",
          uniqueItems: true,
          items: { type: "string", minLength: 1 },
        },
        promptAndModelVersioning: {
          type: "array",
          uniqueItems: true,
          items: { type: "string", minLength: 1 },
        },
        rollbackStrategy: {
          type: "array",
          uniqueItems: true,
          items: { type: "string", minLength: 1 },
        },
        evidencePath: { type: "string", minLength: 1 },
      },
    },
    AICapabilityProfile: {
      type: "object",
      additionalProperties: false,
      required: [
        "overallStatus",
        "summary",
        "activeLayers",
        "agents",
        "rag",
        "evaluations",
        "guardrails",
        "llmops",
      ],
      properties: {
        overallStatus: { $ref: "#/$defs/AICapabilityStatus" },
        summary: { $ref: "#/$defs/LocalizedText" },
        activeLayers: {
          type: "array",
          uniqueItems: true,
          items: { $ref: "#/$defs/AILayer" },
        },
        agents: { $ref: "#/$defs/AIAgentCapability" },
        rag: { $ref: "#/$defs/AIRagCapability" },
        evaluations: { $ref: "#/$defs/AIEvaluationCapability" },
        guardrails: { $ref: "#/$defs/AIGuardrailsCapability" },
        llmops: { $ref: "#/$defs/AILLMOpsCapability" },
      },
    },
    AIDistributionSummary: {
      type: "object",
      additionalProperties: false,
      required: [
        "projectsWithAICount",
        "plannedAICount",
        "countByAILayer",
        "countByVerifiedOrPartialAILayer",
        "countByAIStatus",
        "ragEnabledCount",
        "guardrailsEnabledCount",
        "evaluationsVerifiedCount",
      ],
      properties: {
        projectsWithAICount: { type: "integer", minimum: 0 },
        plannedAICount: { type: "integer", minimum: 0 },
        countByAILayer: { type: "object" },
        countByVerifiedOrPartialAILayer: { type: "object" },
        countByAIStatus: { type: "object" },
        ragEnabledCount: { type: "integer", minimum: 0 },
        guardrailsEnabledCount: { type: "integer", minimum: 0 },
        evaluationsVerifiedCount: { type: "integer", minimum: 0 },
      },
    },
    ArchitectureTradeoff: {
      type: "object",
      additionalProperties: false,
      required: [
        "id",
        "title",
        "impact",
        "mitigation",
        "layer",
        "severity",
        "knownGap",
      ],
      properties: {
        id: { type: "string", pattern: "^[a-z0-9]+(?:-[a-z0-9]+)*$" },
        title: { $ref: "#/$defs/LocalizedText" },
        impact: { $ref: "#/$defs/LocalizedText" },
        mitigation: { $ref: "#/$defs/LocalizedText" },
        layer: { $ref: "#/$defs/StackLayer" },
        severity: { type: "string", enum: [...TRADEOFF_SEVERITIES] },
        knownGap: { type: "boolean" },
        evidencePath: { type: "string", minLength: 1 },
      },
    },
    Project: {
      type: "object",
      additionalProperties: false,
      required: [
        "id",
        "slug",
        "shortTitle",
        "title",
        "summary",
        "problem",
        "proves",
        "repository",
        "featured",
        "updatedAt",
        "complexityScore",
        "roleFitScore",
        "domain",
        "stackLayers",
        "roleTags",
        "stack",
        "fullstack",
        "devops",
        "tradeoffs",
        "deploymentProof",
        "metrics",
        "caseStudyRef",
      ],
      properties: {
        id: { type: "string", pattern: "^[a-z0-9]+(?:-[a-z0-9]+)*$" },
        slug: { type: "string", pattern: "^[a-z0-9]+(?:-[a-z0-9]+)*$" },
        shortTitle: { type: "string", minLength: 1, maxLength: 12 },
        title: { $ref: "#/$defs/LocalizedText" },
        summary: { $ref: "#/$defs/LocalizedText" },
        problem: { $ref: "#/$defs/LocalizedText" },
        proves: { $ref: "#/$defs/LocalizedText" },
        repository: { type: "string", format: "uri" },
        featured: { type: "boolean" },
        updatedAt: { type: "string", pattern: "^\\d{4}-(0[1-9]|1[0-2])$" },
        complexityScore: { type: "integer", minimum: 1, maximum: 5 },
        roleFitScore: { type: "number", minimum: 0, maximum: 100 },
        domain: { $ref: "#/$defs/ProjectDomain" },
        stackLayers: {
          type: "array",
          minItems: 1,
          uniqueItems: true,
          items: { $ref: "#/$defs/StackLayer" },
        },
        roleTags: {
          type: "array",
          minItems: 1,
          uniqueItems: true,
          items: { $ref: "#/$defs/RoleAlignmentTag" },
        },
        stack: {
          type: "array",
          minItems: 1,
          uniqueItems: true,
          items: { type: "string", minLength: 1 },
        },
        fullstack: { type: "object" },
        devops: { type: "object" },
        aiMetadata: { $ref: "#/$defs/AICapabilityProfile" },
        tradeoffs: {
          type: "array",
          minItems: 1,
          items: { $ref: "#/$defs/ArchitectureTradeoff" },
        },
        deploymentProof: { type: "object" },
        metrics: { type: "object" },
        caseStudyRef: { type: "object" },
      },
    },
  },
} as const;
