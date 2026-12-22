import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { beforeEach, describe, expect, it, vi } from "vitest";

import { buildPortfolioManifest, projectsCatalog } from "@/data/projects";
import {
  computeAIDistributionSummary,
  computeAIMaturityScore,
  createDefaultAICapabilityProfile,
  createDefaultFilterState,
  createInitialPortfolioState,
  filterProjects,
  groupProjectsByAILayer,
  isAICapabilityStatus,
  isAIEvaluationMetricStatus,
  isAILayer,
  isValidAICapabilityProfile,
  normalizeAICapabilityProfile,
  normalizeProjectCatalog,
  parseFiltersFromSearchParams,
  PORTFOLIO_JSON_SCHEMA,
  portfolioReducer,
  queryProjects,
  resolveProjectAIProfile,
  sanitizeFilterState,
  selectActiveFilterCount,
  selectAIDistribution,
  selectProjectAIProfile,
  selectProjectsWithAI,
  selectStatus,
  selectVisibleProjects,
  serializeFiltersToSearchParams,
  sortProjects,
  validateAICapabilityProfile,
  validateProject,
  type AICapabilityProfile,
  type Project,
} from "@/domain";
import {
  clearPortfolioCache,
  loadPortfolioCatalog,
  type StorageLike,
} from "@/lib/portfolio-service";

function createVerifiedAIProfile(): AICapabilityProfile {
  return {
    overallStatus: "verified",
    summary: {
      "pt-BR":
        "Assistente operacional com agentes MCP, RAG hibrido, guardrails de entrada/saida e avaliacoes em CI.",
      "en-US":
        "Operational assistant with MCP agents, hybrid RAG, input/output guardrails and CI evaluations.",
    },
    activeLayers: ["agents", "rag", "evaluations", "guardrails", "llmops"],
    agents: {
      status: "verified",
      orchestrationPatterns: ["Router + deterministic tool-calling loop"],
      toolsAndMcp: ["Read-only MCP inventory server"],
      memoryStrategy: ["Session-scoped sliding window"],
      humanInTheLoop: ["Explicit confirmation before mutating actions"],
      failureAndRetryControls: [
        "Bounded 2-retry exponential backoff with idempotency keys",
      ],
      evidencePath: "apps/api/src/agents/router.py",
    },
    rag: {
      status: "verified",
      chunkingStrategy: ["Heading-aware markdown chunking (512 tokens)"],
      retrievalStrategy: ["Hybrid BM25 + dense vector reranking"],
      sources: ["Versioned ADRs and runbooks"],
      embeddingsAndIndexes: ["pgvector HNSW index"],
      citations: ["Inline file-path and commit-SHA citations"],
      freshnessPolicy: ["Re-indexed on main branch CI pipeline"],
      evidencePath: "apps/api/src/rag/retriever.py",
    },
    evaluations: {
      status: "verified",
      capturedPolicy: "verified-only",
      suitesAndDatasets: ["Golden runbook QA dataset (40 cases)"],
      verifiedMetrics: [
        {
          key: "eval_cases_count",
          label: {
            "pt-BR": "Casos na suite de avaliacao",
            "en-US": "Evaluation suite cases",
          },
          status: "verified",
          value: 40,
          source: "verified-repo",
          evidencePath: "tests/evals/dataset.json",
        },
        {
          key: "p95_latency_ms",
          label: {
            "pt-BR": "Latencia p95 em producao",
            "en-US": "Production p95 latency",
          },
          status: "planned",
        },
        {
          key: "multimodal_ocr_f1",
          label: {
            "pt-BR": "F1 de OCR multimodal",
            "en-US": "Multimodal OCR F1",
          },
          status: "not_applicable",
        },
      ],
      ciRegressionGates: ["Blocking pytest eval smoke suite on PRs"],
      evidencePath: ".github/workflows/evals.yml",
    },
    guardrails: {
      status: "verified",
      inputOutputValidation: ["Strict JSON Schema output parser"],
      piiAndSecretsControls: ["Regex + entropy secret redaction filter"],
      promptInjectionDefenses: [
        "Delimited untrusted context + read-only tool allowlist",
      ],
      costAndTokenLimits: ["Max 2048 output tokens and per-user rate limit"],
      deterministicFallback: [
        "Static runbook lookup when LLM provider is unavailable",
      ],
      evidencePath: "apps/api/src/guardrails/policy.py",
    },
    llmops: {
      status: "verified",
      tracingAndObservability: ["OpenTelemetry traces with prompt version tag"],
      promptAndModelVersioning: [
        "Git-versioned prompt templates + pinned model snapshots",
      ],
      rollbackStrategy: ["Instant prompt/model pointer revert via config"],
      evidencePath: "prompts/registry.yaml",
    },
  };
}

function createPartialAIProfile(): AICapabilityProfile {
  return {
    overallStatus: "partial",
    summary: {
      "pt-BR":
        "Camadas parciais de RAG e guardrails ativos; avaliacoes e LLMOps planejados.",
      "en-US":
        "Partial active RAG and guardrails layers; evaluations and LLMOps planned.",
    },
    activeLayers: ["rag", "guardrails"],
    agents: {
      status: "none",
      orchestrationPatterns: [],
      toolsAndMcp: [],
      memoryStrategy: [],
      humanInTheLoop: [],
      failureAndRetryControls: [],
    },
    rag: {
      status: "partial",
      chunkingStrategy: ["Fixed-window paragraph chunking"],
      retrievalStrategy: ["Vector top-k retrieval"],
      sources: ["Internal docs"],
      embeddingsAndIndexes: ["pgvector IVFFlat"],
      citations: ["Document title citation"],
      freshnessPolicy: ["Manual rebuild"],
    },
    evaluations: {
      status: "planned",
      capturedPolicy: "verified-only",
      suitesAndDatasets: ["Planned: retrieval recall suite"],
      verifiedMetrics: [
        {
          key: "retrieval_recall_at_5",
          label: { "pt-BR": "Recall@5", "en-US": "Recall@5" },
          status: "planned",
        },
      ],
      ciRegressionGates: [],
    },
    guardrails: {
      status: "verified",
      inputOutputValidation: ["Strict Pydantic response validation"],
      piiAndSecretsControls: ["Secret redaction before logging"],
      promptInjectionDefenses: [],
      costAndTokenLimits: ["Per-request max_tokens cap"],
      deterministicFallback: ["Deterministic rule-based response on timeout"],
      evidencePath: "src/guardrails.py",
    },
    llmops: {
      status: "planned",
      tracingAndObservability: ["Planned: structured trace correlation"],
      promptAndModelVersioning: [],
      rollbackStrategy: [],
    },
  };
}

function buildMixedAICatalog(): readonly Project[] {
  const verifiedProject: Project = {
    ...structuredClone(projectsCatalog[0]),
    id: "ai-verified-ops",
    slug: "ai-verified-ops",
    shortTitle: "AIOps",
    caseStudyRef: {
      ...structuredClone(projectsCatalog[0].caseStudyRef),
      slug: "ai-verified-ops",
      shortTitle: "AIOps",
      paths: {
        "pt-BR": "/projects/ai-verified-ops/",
        "en-US": "/en/projects/ai-verified-ops/",
      },
    },
    aiMetadata: createVerifiedAIProfile(),
  };

  const partialProject: Project = {
    ...structuredClone(projectsCatalog[1]),
    id: "ai-partial-rag",
    slug: "ai-partial-rag",
    shortTitle: "PartialAI",
    caseStudyRef: {
      ...structuredClone(projectsCatalog[1].caseStudyRef),
      slug: "ai-partial-rag",
      shortTitle: "PartialAI",
      paths: {
        "pt-BR": "/projects/ai-partial-rag/",
        "en-US": "/en/projects/ai-partial-rag/",
      },
    },
    aiMetadata: createPartialAIProfile(),
  };

  const plannedProject = structuredClone(projectsCatalog[0]); // flowstock (planned)

  const legacyWithoutAI = structuredClone(projectsCatalog[2]); // projeto-korp
  delete (legacyWithoutAI as { aiMetadata?: AICapabilityProfile }).aiMetadata;

  return [verifiedProject, partialProject, plannedProject, legacyWithoutAI];
}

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

describe("AI domain schema, validation and deterministic normalization", () => {
  it("validates type guards and a full verified AI capability profile", () => {
    expect(isAILayer("agents")).toBe(true);
    expect(isAILayer("llmops")).toBe(true);
    expect(isAILayer("unknown")).toBe(false);
    expect(isAICapabilityStatus("verified")).toBe(true);
    expect(isAICapabilityStatus("partial")).toBe(true);
    expect(isAICapabilityStatus("draft")).toBe(false);
    expect(isAIEvaluationMetricStatus("not_applicable")).toBe(true);
    expect(isAIEvaluationMetricStatus("estimated")).toBe(false);

    const profile = createVerifiedAIProfile();
    expect(isValidAICapabilityProfile(profile)).toBe(true);
    const result = validateAICapabilityProfile(profile);
    expect(result.ok).toBe(true);
    expect(result.issues).toEqual([]);
  });

  it("keeps projects without aiMetadata backward-compatible and resolves deterministic defaults", () => {
    const legacy = structuredClone(projectsCatalog[2]);
    delete (legacy as { aiMetadata?: AICapabilityProfile }).aiMetadata;

    const validation = validateProject(legacy);
    expect(validation.ok).toBe(true);

    const resolved = resolveProjectAIProfile(legacy);
    expect(resolved.overallStatus).toBe("none");
    expect(resolved.activeLayers).toEqual([]);
    expect(resolved.evaluations.capturedPolicy).toBe("verified-only");

    const normalized = normalizeProjectCatalog([legacy]);
    expect(normalized.fallbackUsed).toBe(false);
    expect(normalized.droppedCount).toBe(0);
    expect(normalized.projects[0]?.aiMetadata?.overallStatus).toBe("none");
  });

  it("rejects invented metrics, unsupported verified claims, policy violations and house style issues", () => {
    const invalidProfile = {
      overallStatus: "none",
      summary: {
        "pt-BR": "TODO \u2014 texto invalido `quebrado",
        "en-US": "",
      },
      activeLayers: ["rag", "agents"],
      agents: {
        status: "verified",
        orchestrationPatterns: [],
        toolsAndMcp: [],
        memoryStrategy: [],
        humanInTheLoop: [],
        failureAndRetryControls: [],
        evidencePath: "../outside.py",
      },
      rag: {
        status: "planned",
        chunkingStrategy: [],
        retrievalStrategy: [],
        sources: [],
        embeddingsAndIndexes: [],
        citations: [],
        freshnessPolicy: [],
      },
      evaluations: {
        status: "verified",
        capturedPolicy: "estimated",
        suitesAndDatasets: [],
        verifiedMetrics: [
          {
            key: "fake_latency",
            label: { "pt-BR": "Latencia", "en-US": "Latency" },
            status: "planned",
            value: 120,
          },
          {
            key: "missing_verified_val",
            label: { "pt-BR": "Acuracia", "en-US": "Accuracy" },
            status: "verified",
          },
        ],
        ciRegressionGates: [],
      },
      guardrails: {
        status: "invalid-status",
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

    const result = validateAICapabilityProfile(invalidProfile);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      const codes = new Set(result.issues.map((issue) => issue.code));
      expect(codes.has("PLACEHOLDER_TEXT")).toBe(true);
      expect(codes.has("EM_DASH_DISALLOWED")).toBe(true);
      expect(codes.has("UNBALANCED_CODE_MARKUP")).toBe(true);
      expect(codes.has("EMPTY_TRANSLATION")).toBe(true);
      expect(codes.has("INVALID_EVIDENCE_PATH")).toBe(true);
      expect(codes.has("UNSUPPORTED_VERIFIED_CLAIM")).toBe(true);
      expect(codes.has("INVALID_AI_EVAL_POLICY")).toBe(true);
      expect(codes.has("UNVERIFIED_METRIC_VALUE")).toBe(true);
      expect(codes.has("MISSING_VERIFIED_METRIC_VALUE")).toBe(true);
      expect(codes.has("INVALID_METRIC_SOURCE")).toBe(true);
      expect(codes.has("INVALID_AI_STATUS")).toBe(true);
      expect(codes.has("INCONSISTENT_ACTIVE_LAYER")).toBe(true);
      expect(codes.has("INCONSISTENT_AI_OVERALL_STATUS")).toBe(true);
    }
  });

  it("normalizes partial and malformed AI profiles deterministically into schema-valid profiles", () => {
    const missing = normalizeAICapabilityProfile(undefined);
    expect(missing.fallbackUsed).toBe(false);
    expect(missing.issues).toEqual([]);
    expect(missing.profile.overallStatus).toBe("none");

    const nonObject = normalizeAICapabilityProfile("corrupted-string");
    expect(nonObject.fallbackUsed).toBe(true);
    expect(nonObject.issues.length).toBeGreaterThan(0);
    expect(nonObject.profile).toEqual(createDefaultAICapabilityProfile());

    const partial = normalizeAICapabilityProfile({
      rag: {
        status: "partial",
        retrievalStrategy: ["Hybrid search", "hybrid search"],
        sources: ["Docs"],
      },
      evaluations: {
        status: "verified",
        capturedPolicy: "wrong-policy",
        verifiedMetrics: [
          {
            key: "hallucinated_score",
            label: { "pt-BR": "Score", "en-US": "Score" },
            status: "planned",
            value: 99.9,
          },
        ],
      },
    });

    expect(partial.fallbackUsed).toBe(true);
    expect(partial.issues.length).toBeGreaterThan(0);
    expect(partial.profile.overallStatus).toBe("partial");
    expect(partial.profile.activeLayers).toEqual(["rag"]);
    expect(partial.profile.rag.retrievalStrategy).toEqual(["Hybrid search"]);
    expect(partial.profile.evaluations.capturedPolicy).toBe("verified-only");
    expect(partial.profile.evaluations.verifiedMetrics).toEqual([]);
    expect(partial.profile.evaluations.status).toBe("planned");
    expect(validateAICapabilityProfile(partial.profile).ok).toBe(true);
  });

  it("repairs malformed aiMetadata during normalizeProjectCatalog without losing valid projects", () => {
    const withBrokenAI = {
      ...structuredClone(projectsCatalog[0]),
      aiMetadata: { overallStatus: "broken", agents: "not-an-object" },
    };

    expect(validateProject(withBrokenAI).ok).toBe(false);

    const normalized = normalizeProjectCatalog([withBrokenAI], projectsCatalog);
    expect(normalized.fallbackUsed).toBe(false);
    expect(normalized.droppedCount).toBe(0);
    expect(normalized.projects).toHaveLength(1);
    expect(normalized.projects[0]?.slug).toBe(projectsCatalog[0].slug);
    expect(normalized.projects[0]?.aiMetadata?.overallStatus).toBe("none");
    expect(normalized.issues.length).toBeGreaterThan(0);
  });

  it("exposes complete AI definitions in PORTFOLIO_JSON_SCHEMA (Draft 2020-12)", () => {
    expect(PORTFOLIO_JSON_SCHEMA.$schema).toContain("2020-12");
    expect(PORTFOLIO_JSON_SCHEMA.$defs.AILayer.enum).toEqual([
      "agents",
      "rag",
      "evaluations",
      "guardrails",
      "llmops",
    ]);
    expect(PORTFOLIO_JSON_SCHEMA.$defs.AICapabilityStatus.enum).toEqual([
      "verified",
      "partial",
      "planned",
      "none",
    ]);
    expect(PORTFOLIO_JSON_SCHEMA.$defs.AICapabilityProfile.required).toEqual([
      "overallStatus",
      "summary",
      "activeLayers",
      "agents",
      "rag",
      "evaluations",
      "guardrails",
      "llmops",
    ]);
    expect(PORTFOLIO_JSON_SCHEMA.$defs.Project.properties.aiMetadata.$ref).toBe(
      "#/$defs/AICapabilityProfile",
    );
    expect(PORTFOLIO_JSON_SCHEMA.$defs.Project.required).not.toContain(
      "aiMetadata",
    );
  });
});

describe("AI domain queries, filters, sorting, summaries and URL sync", () => {
  it("combines aiLayers, aiStatus, hasRagOnly, hasGuardrailsOnly and text queries accurately", () => {
    const catalog = buildMixedAICatalog();

    const ragOnly = filterProjects(
      catalog,
      createDefaultFilterState({ hasRagOnly: true }),
      "en-US",
    );
    expect(ragOnly.map((item) => item.slug)).toEqual([
      "ai-verified-ops",
      "ai-partial-rag",
    ]);

    const guardrailsAndAgents = filterProjects(
      catalog,
      createDefaultFilterState({
        aiLayers: ["agents", "guardrails"],
        layerMatchMode: "all",
        hasGuardrailsOnly: true,
      }),
      "en-US",
    );
    expect(guardrailsAndAgents.map((item) => item.slug)).toEqual([
      "ai-verified-ops",
    ]);

    const plannedOrNone = filterProjects(
      catalog,
      createDefaultFilterState({ aiStatus: ["planned", "none"] }),
      "pt-BR",
    );
    expect(plannedOrNone.map((item) => item.slug)).toEqual([
      "flowstock",
      "projeto-korp",
    ]);

    const textInAI = filterProjects(
      catalog,
      createDefaultFilterState({ query: "pgvector mcp" }),
      "en-US",
    );
    expect(textInAI.map((item) => item.slug)).toEqual(["ai-verified-ops"]);

    // On the real repository catalog, hasRagOnly is honestly empty
    const realRag = filterProjects(
      projectsCatalog,
      createDefaultFilterState({ hasRagOnly: true }),
      "pt-BR",
    );
    expect(realRag).toEqual([]);
  });

  it("sorts deterministically by ai_maturity across verified, partial, planned and none projects", () => {
    const catalog = buildMixedAICatalog();
    const desc = sortProjects(catalog, "ai_maturity", "desc", "en-US");
    expect(desc.map((item) => item.slug)).toEqual([
      "ai-verified-ops",
      "ai-partial-rag",
      "flowstock",
      "projeto-korp",
    ]);

    const asc = sortProjects(catalog, "ai_maturity", "asc", "en-US");
    expect(asc[0]?.slug).toBe("projeto-korp");
    expect(asc.at(-1)?.slug).toBe("ai-verified-ops");

    expect(computeAIMaturityScore(desc[0]!)).toBeGreaterThan(
      computeAIMaturityScore(desc[1]!),
    );
    expect(computeAIMaturityScore(desc[3]!)).toBe(0);

    // Real catalog ordering: flowstock (3 planned pillars) > aws-ci-cd-pipeline (2 planned pillars) > 3 none
    const realSorted = sortProjects(
      projectsCatalog,
      "ai_maturity",
      "desc",
      "pt-BR",
    );
    expect(realSorted[0]?.slug).toBe("flowstock");
    expect(realSorted[1]?.slug).toBe("aws-ci-cd-pipeline");
  });

  it("computes AI distribution summary and groups projects by AI layer", () => {
    const catalog = buildMixedAICatalog();
    const summary = computeAIDistributionSummary(catalog);
    expect(summary.projectsWithAICount).toBe(2);
    expect(summary.plannedAICount).toBe(1);
    expect(summary.ragEnabledCount).toBe(2);
    expect(summary.guardrailsEnabledCount).toBe(2);
    expect(summary.evaluationsVerifiedCount).toBe(1);
    expect(summary.countByAIStatus).toEqual({
      verified: 1,
      partial: 1,
      planned: 1,
      none: 1,
    });
    expect(summary.countByAILayer.agents).toBe(1);
    expect(summary.countByAILayer.rag).toBe(2);
    expect(summary.countByAILayer.guardrails).toBe(3);
    expect(summary.countByVerifiedOrPartialAILayer.guardrails).toBe(2);

    const grouped = groupProjectsByAILayer(catalog);
    expect(grouped.agents.map((item) => item.slug)).toEqual([
      "ai-verified-ops",
    ]);
    expect(grouped.llmops.map((item) => item.slug)).toEqual([
      "ai-verified-ops",
      "ai-partial-rag",
      "flowstock",
    ]);
  });

  it("round-trips AI filters through URLSearchParams without breaking legacy params", () => {
    const withAI = createDefaultFilterState({
      query: "rag",
      layers: ["backend", "security"],
      aiLayers: ["agents", "rag"],
      aiStatus: ["verified", "partial"],
      hasRagOnly: true,
      hasGuardrailsOnly: true,
      sortBy: "ai_maturity",
      sortDirection: "desc",
    });

    const params = serializeFiltersToSearchParams(withAI);
    expect(params.get("aiLayers")).toBe("agents,rag");
    expect(params.get("aiStatus")).toBe("verified,partial");
    expect(params.get("rag")).toBe("1");
    expect(params.get("guardrails")).toBe("1");
    expect(params.get("sort")).toBe("ai_maturity");

    const parsed = parseFiltersFromSearchParams(`?${params.toString()}`);
    expect(parsed).toEqual(withAI);

    // Invalid and duplicate AI params are sanitized deterministically
    const noisy = parseFiltersFromSearchParams(
      "?aiLayers=rag,bogus,rag&aiStatus=verified,invalid&rag=true&guardrails=0",
    );
    expect(noisy.aiLayers).toEqual(["rag"]);
    expect(noisy.aiStatus).toEqual(["verified"]);
    expect(noisy.hasRagOnly).toBe(true);
    expect(noisy.hasGuardrailsOnly).toBeUndefined();

    // Legacy default state emits zero AI params
    const legacyParams = serializeFiltersToSearchParams(
      sanitizeFilterState({ layers: ["infra"] }),
    );
    expect(legacyParams.toString()).toBe("layers=infra");
  });
});

describe("AI store actions, pure selectors and service resilience", () => {
  beforeEach(() => {
    clearPortfolioCache();
  });

  it("handles AI reducer actions and pure selectors deterministically", () => {
    const catalog = buildMixedAICatalog();
    let state = createInitialPortfolioState({
      locale: "pt-BR",
      initialProjects: catalog,
    });

    expect(selectAIDistribution(state).projectsWithAICount).toBe(2);
    expect(selectProjectsWithAI(state).map((p) => p.slug)).toEqual([
      "ai-verified-ops",
      "ai-partial-rag",
    ]);
    expect(
      selectProjectsWithAI(state, { includePlanned: true }).map((p) => p.slug),
    ).toEqual(["ai-verified-ops", "flowstock", "ai-partial-rag"]);

    const sortedByAI = portfolioReducer(state, {
      type: "SET_SORT",
      sortBy: "ai_maturity",
    });
    expect(
      selectProjectsWithAI(sortedByAI, { includePlanned: true }).map(
        (p) => p.slug,
      ),
    ).toEqual(["ai-verified-ops", "ai-partial-rag", "flowstock"]);
    expect(selectProjectAIProfile(state, "projeto-korp")?.overallStatus).toBe(
      "none",
    );
    expect(selectProjectAIProfile(state, "unknown-slug")).toBeNull();

    state = portfolioReducer(state, {
      type: "TOGGLE_AI_LAYER",
      layer: "rag",
    });
    state = portfolioReducer(state, {
      type: "TOGGLE_AI_STATUS",
      status: "verified",
    });
    state = portfolioReducer(state, {
      type: "SET_HAS_RAG_ONLY",
      enabled: true,
    });
    state = portfolioReducer(state, {
      type: "SET_HAS_GUARDRAILS_ONLY",
      enabled: true,
    });
    expect(selectActiveFilterCount(state)).toBe(4);
    expect(selectVisibleProjects(state).map((p) => p.slug)).toEqual([
      "ai-verified-ops",
    ]);

    state = portfolioReducer(state, { type: "RESET_FILTERS" });
    expect(selectActiveFilterCount(state)).toBe(0);
    expect(selectVisibleProjects(state)).toHaveLength(4);

    // Real catalog transitions cleanly to empty state when filtering for active RAG
    const realState = portfolioReducer(
      createInitialPortfolioState({
        locale: "en-US",
        initialProjects: projectsCatalog,
      }),
      { type: "SET_HAS_RAG_ONLY", enabled: true },
    );
    expect(selectStatus(realState)).toBe("empty");
    expect(
      queryProjects(projectsCatalog, realState.filters, "en-US").total,
    ).toBe(0);
  });

  it("preserves cache and normalizes malformed AI payloads in portfolio-service", async () => {
    const storage = createMemoryStorage();
    const mixedRemote = {
      projects: [
        {
          ...structuredClone(projectsCatalog[0]),
          aiMetadata: { overallStatus: "corrupted", rag: "bad" },
        },
        (() => {
          const legacy = structuredClone(projectsCatalog[2]);
          delete (legacy as { aiMetadata?: AICapabilityProfile }).aiMetadata;
          return legacy;
        })(),
      ],
    };

    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValue(jsonResponse(mixedRemote));

    const first = await loadPortfolioCatalog({
      endpoint: "/data/ai-resilient.json",
      fetcher,
      storage,
      cacheTtlMs: 60_000,
    });
    expect(first.source).toBe("network");
    expect(first.fallbackUsed).toBe(false);
    expect(first.projects).toHaveLength(2);
    expect(first.projects[0]?.aiMetadata?.overallStatus).toBe("none");
    expect(first.projects[1]?.aiMetadata?.overallStatus).toBe("none");

    // Storage cache validation succeeds because normalized AI profiles are schema-valid
    clearPortfolioCache();
    const cached = await loadPortfolioCatalog({
      endpoint: "/data/ai-resilient.json",
      fetcher,
      storage,
      cacheTtlMs: 60_000,
    });
    expect(cached.source).toBe("storage-cache");
    expect(cached.projects).toHaveLength(2);
  });

  it("verifies static manifest and JSON schema parity with zero drift and verified-only AI metrics", () => {
    const rootDir = resolve(process.cwd());
    const diskManifest = JSON.parse(
      readFileSync(resolve(rootDir, "public/data/portfolio.json"), "utf8"),
    );
    const diskSchema = JSON.parse(
      readFileSync(
        resolve(rootDir, "public/data/portfolio.schema.json"),
        "utf8",
      ),
    );

    const expectedManifest = buildPortfolioManifest();
    expect(diskManifest).toEqual(expectedManifest);
    expect(diskSchema).toEqual(PORTFOLIO_JSON_SCHEMA);

    // Ensure no unverified numeric metric exists in the real catalog
    for (const project of expectedManifest.projects) {
      const ai = resolveProjectAIProfile(project);
      expect(ai.evaluations.capturedPolicy).toBe("verified-only");
      for (const metric of ai.evaluations.verifiedMetrics) {
        if (metric.status !== "verified") {
          expect(metric.value).toBeUndefined();
        }
      }
    }
  });
});
