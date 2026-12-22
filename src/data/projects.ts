import {
  casePath,
  caseStudies,
  evidenceUrl,
  getCaseStudyBySlug,
} from "@/data/case-studies";
import { computePortfolioSummary } from "@/domain/query";
import {
  createDefaultAICapabilityProfile,
  validateProjectCatalog,
} from "@/domain/schema";
import type { CaseStudyRef, PortfolioManifest, Project } from "@/domain/types";
import type { CaseStudy } from "@/types";

function requireCaseStudy(slug: string): CaseStudy {
  const found = getCaseStudyBySlug(slug);
  if (!found) {
    throw new Error(`Missing case study for project slug: ${slug}`);
  }
  return found;
}

function buildCaseStudyRef(slug: string): CaseStudyRef {
  const item = requireCaseStudy(slug);
  return {
    slug: item.slug,
    shortTitle: item.shortTitle,
    paths: {
      "pt-BR": casePath(item.slug, "pt-BR"),
      "en-US": casePath(item.slug, "en-US"),
    },
    repository: item.repository,
    decisionCount: item.decisions.length,
    tradeoffCount: item.tradeoffs.length,
    failureModeCount: item.failureModes.length,
    evidenceCount: item.evidence.length,
  };
}

function repoEvidence(slug: string, path: string): string {
  return evidenceUrl(requireCaseStudy(slug), path);
}

const flowstockCase = requireCaseStudy("flowstock");
const korpCase = requireCaseStudy("projeto-korp");
const cicdCase = requireCaseStudy("aws-ci-cd-pipeline");
const iacCase = requireCaseStudy("aws-multi-environment-iac");
const k8sCase = requireCaseStudy("kubernetes-application-stack");

/**
 * Structured Fullstack + DevOps positioning contract ready for Codex UI binding
 * without mutating existing visual copy or breaking E2E assertions.
 */
export const portfolioPositioning: PortfolioManifest["positioning"] = {
  targetTrack: "fullstack-devops",
  headline: {
    "pt-BR":
      "Engenharia Fullstack com foco em DevOps: da API e interface ao pipeline seguro, infraestrutura como código e observabilidade.",
    "en-US":
      "Fullstack Engineering with DevOps depth: from API and web UI to secure pipelines, infrastructure as code and observability.",
  },
  valueProposition: {
    "pt-BR":
      "Projetos públicos verificáveis conectando aplicação (Python/FastAPI, Go, React, PostgreSQL) à prática real de plataforma (CI/CD, Terraform, Kubernetes, OIDC, Trivy, SBOM e Prometheus/Grafana).",
    "en-US":
      "Verifiable public systems connecting application engineering (Python/FastAPI, Go, React, PostgreSQL) with platform practices (CI/CD, Terraform, Kubernetes, OIDC, Trivy, SBOM and Prometheus/Grafana).",
  },
  corePillars: [
    {
      id: "frontend",
      label: {
        "pt-BR": "Frontend e Contratos",
        "en-US": "Frontend and Contracts",
      },
    },
    {
      id: "backend",
      label: { "pt-BR": "Backend e Dados", "en-US": "Backend and Data" },
    },
    {
      id: "infra",
      label: {
        "pt-BR": "Infraestrutura e IaC",
        "en-US": "Infrastructure and IaC",
      },
    },
    {
      id: "ci_cd",
      label: { "pt-BR": "CI/CD e Automação", "en-US": "CI/CD and Automation" },
    },
    {
      id: "observability",
      label: { "pt-BR": "Observabilidade", "en-US": "Observability" },
    },
    {
      id: "security",
      label: {
        "pt-BR": "Segurança e Supply Chain",
        "en-US": "Security and Supply Chain",
      },
    },
  ],
};

/**
 * Structured project catalog derived from and cross-checked against the 5
 * verified public case studies. Every metric obeys "verified-only" policy.
 */
export const projectsCatalog: readonly Project[] = [
  {
    id: "flowstock",
    slug: flowstockCase.slug,
    shortTitle: flowstockCase.shortTitle,
    title: flowstockCase.title,
    summary: flowstockCase.tagline,
    problem: flowstockCase.problem,
    proves: flowstockCase.proves,
    repository: flowstockCase.repository,
    featured: true,
    updatedAt: "2026-04",
    complexityScore: 5,
    roleFitScore: 98,
    domain: "fullstack-ops",
    stackLayers: [
      "frontend",
      "backend",
      "infra",
      "ci_cd",
      "observability",
      "security",
    ],
    roleTags: [
      "fullstack-devops",
      "devsecops",
      "platform-engineering",
      "sre-reliability",
    ],
    stack: flowstockCase.stack,
    fullstack: {
      hasApplicationCode: true,
      architecturePattern: {
        "pt-BR":
          "Monólito modular (identity, master data) com SPA React e edge proxy Caddy",
        "en-US":
          "Modular monolith (identity, master data) with React SPA and Caddy edge proxy",
      },
      languages: ["Python", "TypeScript"],
      frameworks: ["FastAPI", "React"],
      apis: ["REST API (/api/*)", "Health & Prometheus (/metrics)"],
      databases: ["PostgreSQL 17", "Alembic migrations"],
      auth: [
        "Opaque server-side sessions",
        "Hashed session tokens",
        "RBAC",
        "CSRF protection",
      ],
      stateManagement: [
        "Server-side session state",
        "Modular frontend client state",
      ],
      automatedTests: [
        "Pytest (24 backend tests, 84.97% coverage)",
        "Frontend unit tests (22 tests)",
        "ruff + mypy + typecheck",
      ],
    },
    devops: {
      maturity: "production-grade",
      ciCd: [
        "GitHub Actions (3 tracks: backend, frontend, containers)",
        "Immutable SHA-tagged build candidates",
      ],
      iac: ["Docker Compose profiles (application, observability)"],
      containersAndOrchestration: [
        "Docker multi-stage builds",
        "Docker Compose",
        "Read-only rootfs with tmpfs mounts",
      ],
      authAndIdentity: [
        "Non-root API container (uid 10001)",
        "no-new-privileges",
      ],
      observability: [
        "Prometheus scrape over internal network",
        "Grafana dashboards",
        "Structured logs with correlation IDs",
      ],
      securityAndSupplyChain: [
        "Trivy blocking HIGH/CRITICAL gate",
        "Syft SPDX SBOM artifacts",
        "sha256 digest-pinned base images",
        "pip-audit and pnpm audit",
        "SARIF container evidence",
      ],
      networking: [
        "Caddy edge reverse proxy (127.0.0.1)",
        "Segmented internal Docker networks (application, data)",
        "Security headers (nosniff, DENY, Permissions-Policy)",
      ],
    },
    aiMetadata: {
      overallStatus: "planned",
      summary: {
        "pt-BR":
          "Sem runtime de IA/LLM em produção hoje; os controles verificados de plataforma (CI em 3 trilhas, logs com correlation ID, Prometheus/Grafana, Trivy e SBOM) formam a base planejada para LLMOps, guardrails e gates de avaliação.",
        "en-US":
          "No AI/LLM runtime in production today; verified platform controls (3-track CI, correlation-ID logs, Prometheus/Grafana, Trivy and SBOM) form the planned foundation for LLMOps, guardrails and evaluation gates.",
      },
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
        status: "planned",
        capturedPolicy: "verified-only",
        suitesAndDatasets: [
          "Planned: golden domain Q&A evaluation suite gated alongside pytest",
        ],
        verifiedMetrics: [
          {
            key: "eval_regression_pass_rate",
            label: {
              "pt-BR": "Taxa de regressão em suíte de avaliação",
              "en-US": "Evaluation regression pass rate",
            },
            status: "planned",
            evidencePath: ".github/workflows/ci.yml",
          },
          {
            key: "rag_groundedness",
            label: {
              "pt-BR": "Fundamentação de respostas RAG",
              "en-US": "RAG groundedness score",
            },
            status: "not_applicable",
          },
        ],
        ciRegressionGates: [
          "Planned: extend 3-track GitHub Actions workflow (.github/workflows/ci.yml) with deterministic eval gate",
        ],
        evidencePath: ".github/workflows/ci.yml",
      },
      guardrails: {
        status: "planned",
        inputOutputValidation: [
          "Planned: strict Pydantic schema validation for structured LLM responses",
        ],
        piiAndSecretsControls: [
          "Existing platform baseline: opaque server-side sessions, secret-free Git and pip-audit/pnpm audit",
        ],
        promptInjectionDefenses: [],
        costAndTokenLimits: [
          "Planned: per-session token budget and request rate limits at Caddy/FastAPI boundary",
        ],
        deterministicFallback: [
          "Planned: deterministic REST/PostgreSQL fallback when AI assistance is unavailable",
        ],
        evidencePath: "deployment/docker/Caddyfile",
      },
      llmops: {
        status: "planned",
        tracingAndObservability: [
          "Existing telemetry baseline: Prometheus metrics, Grafana dashboards and structured logs with correlation IDs",
        ],
        promptAndModelVersioning: [
          "Planned: git-versioned prompt templates pinned alongside immutable SHA container tags",
        ],
        rollbackStrategy: [
          "Existing immutable SHA-tagged build candidates ready for deterministic rollback",
        ],
        evidencePath: "docs/decisions/003-container-supply-chain.md",
      },
    },
    tradeoffs: [
      {
        id: "flowstock-nginx-non-root-gap",
        title: {
          "pt-BR": "Imagem web nginx ainda roda master como root",
          "en-US": "Web nginx image still runs master process as root",
        },
        impact: {
          "pt-BR":
            "Cria divergência entre o ADR 003 (non-root) e o container web em runtime.",
          "en-US":
            "Creates drift between ADR 003 (non-root) and the web container at runtime.",
        },
        mitigation: {
          "pt-BR":
            "Migrar para `nginx-unprivileged` ou definir `USER nginx` com pid em `/tmp`.",
          "en-US":
            "Switch to `nginx-unprivileged` or set `USER nginx` with pid under `/tmp`.",
        },
        layer: "security",
        severity: "high",
        knownGap: true,
        evidencePath: "deployment/docker/web.Dockerfile",
      },
      {
        id: "flowstock-metrics-shared-edge",
        title: {
          "pt-BR":
            "Endpoint `/metrics` encaminhado na porta de entrada do Caddy",
          "en-US": "`/metrics` endpoint forwarded on the Caddy entry port",
        },
        impact: {
          "pt-BR":
            "Aumenta superfície de exposição de telemetria caso o edge seja publicado.",
          "en-US":
            "Expands telemetry exposure surface if the edge is publicly exposed.",
        },
        mitigation: {
          "pt-BR":
            "Servir `/metrics` exclusivamente na rede interna ou listener dedicado.",
          "en-US":
            "Serve `/metrics` exclusively on the internal network or a dedicated listener.",
        },
        layer: "observability",
        severity: "medium",
        knownGap: false,
        evidencePath: "deployment/docker/Caddyfile",
      },
      {
        id: "flowstock-unsigned-digests",
        title: {
          "pt-BR": "Digests registrados sem assinatura criptográfica",
          "en-US": "Digests recorded without cryptographic image signing",
        },
        impact: {
          "pt-BR":
            "Rastreabilidade garantida por SHA, mas sem verificação de procedência SLSA.",
          "en-US":
            "Traceability guaranteed by SHA, but without SLSA provenance verification.",
        },
        mitigation: {
          "pt-BR": "Assinar imagens com cosign e anexar atestação SLSA no CI.",
          "en-US":
            "Sign images with cosign and attach SLSA attestations in CI.",
        },
        layer: "ci_cd",
        severity: "low",
        knownGap: false,
        evidencePath: ".github/workflows/ci.yml",
      },
    ],
    deploymentProof: {
      environment: "ci-ephemeral",
      verificationMethod: {
        "pt-BR":
          "Pipeline CI em 3 trilhas com testes, auditoria de dependências, Trivy bloqueante e artefatos SBOM SPDX + SARIF.",
        "en-US":
          "3-track CI pipeline with tests, dependency audits, blocking Trivy scan and SPDX SBOM + SARIF artifacts.",
      },
      ciWorkflowPath: ".github/workflows/ci.yml",
      iacPath: "deployment/docker/compose.yaml",
      containerHardening: [
        "sha256 digest pinning",
        "non-root API (uid 10001)",
        "read-only rootfs",
        "no-new-privileges",
        "internal data network isolation",
      ],
      supplyChainControls: [
        "Trivy HIGH/CRITICAL blocking gate",
        "Syft SPDX SBOM per image",
        "pip-audit + pnpm audit",
        "SARIF evidence artifact",
      ],
      reproducibleCommand:
        "docker compose -f deployment/docker/compose.yaml --profile observability up --wait",
      evidenceUrl: repoEvidence("flowstock", ".github/workflows/ci.yml"),
    },
    metrics: {
      capturedPolicy: "verified-only",
      items: [
        {
          key: "ci_tracks",
          label: { "pt-BR": "Trilhas de CI", "en-US": "CI tracks" },
          value: 3,
          source: "verified-repo",
          evidencePath: ".github/workflows/ci.yml",
        },
        {
          key: "automated_tests",
          label: {
            "pt-BR": "Testes automatizados",
            "en-US": "Automated tests",
          },
          value: 46,
          source: "verified-repo",
          evidencePath: ".github/workflows/ci.yml",
        },
        {
          key: "backend_coverage_pct",
          label: { "pt-BR": "Cobertura backend", "en-US": "Backend coverage" },
          value: 84.97,
          unit: "%",
          source: "verified-repo",
          evidencePath: ".github/workflows/ci.yml",
        },
        {
          key: "adrs_versioned",
          label: { "pt-BR": "ADRs versionados", "en-US": "Versioned ADRs" },
          value: 3,
          source: "verified-repo",
          evidencePath: "docs/decisions/001-modular-monolith.md",
        },
      ],
    },
    caseStudyRef: buildCaseStudyRef("flowstock"),
  },
  {
    id: "aws-ci-cd-pipeline",
    slug: cicdCase.slug,
    shortTitle: cicdCase.shortTitle,
    title: cicdCase.title,
    summary: cicdCase.tagline,
    problem: cicdCase.problem,
    proves: cicdCase.proves,
    repository: cicdCase.repository,
    featured: false,
    updatedAt: "2026-03",
    complexityScore: 4,
    roleFitScore: 92,
    domain: "delivery",
    stackLayers: ["backend", "infra", "ci_cd", "observability", "security"],
    roleTags: ["fullstack-devops", "cloud-infra", "devsecops"],
    stack: cicdCase.stack,
    fullstack: {
      hasApplicationCode: true,
      architecturePattern: {
        "pt-BR":
          "API stateless FastAPI empacotada em container para entrega contínua multi-ambiente",
        "en-US":
          "Stateless FastAPI service packaged as a container for multi-environment continuous delivery",
      },
      languages: ["Python"],
      frameworks: ["FastAPI"],
      apis: ["REST API", "Health check endpoint (/health)"],
      databases: [],
      auth: [],
      stateManagement: ["Stateless HTTP API"],
      automatedTests: ["Pytest API suite (tests/test_main.py) gating build"],
    },
    devops: {
      maturity: "hardened",
      ciCd: [
        "GitHub Actions (6 chained jobs)",
        "Path filters to skip docs-only deploys",
        "Dev health gate before production",
        "Idempotent create-or-update deploy",
      ],
      iac: ["AWS App Runner declarative deploy workflow"],
      containersAndOrchestration: [
        "Docker",
        "Amazon ECR (short SHA tags)",
        "AWS App Runner",
      ],
      authAndIdentity: [
        "GitHub OIDC federation (id-token: write)",
        "Separate dev and prod AWS IAM roles",
        "Zero long-lived AWS keys",
      ],
      observability: [
        "Post-deploy HTTP /health verification in dev",
        "App Runner RUNNING status polling",
        "CloudWatch service and application logs",
      ],
      securityAndSupplyChain: [
        "Short-lived OIDC credentials",
        "Commit SHA immutable image tagging",
        "Environment role blast-radius separation",
      ],
      networking: ["Managed HTTPS endpoint via AWS App Runner"],
    },
    aiMetadata: {
      overallStatus: "planned",
      summary: {
        "pt-BR":
          "Sem código de IA/LLM no repositório atual; o pipeline OIDC multi-ambiente com gate de saúde em dev antes de prod está estruturado para incorporar promoção LLMOps e avaliação determinística em CI.",
        "en-US":
          "No AI/LLM code in the current repository; the OIDC multi-environment pipeline with dev health gating before prod is structured to support planned LLMOps promotion and deterministic CI evaluations.",
      },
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
        status: "planned",
        capturedPolicy: "verified-only",
        suitesAndDatasets: [],
        verifiedMetrics: [
          {
            key: "pre_prod_eval_gate",
            label: {
              "pt-BR": "Gate de avaliação pré-produção",
              "en-US": "Pre-production evaluation gate",
            },
            status: "planned",
            evidencePath: ".github/workflows/ci-cd.yml",
          },
        ],
        ciRegressionGates: [
          "Planned: run deterministic eval suite before dev-to-prod App Runner promotion (.github/workflows/ci-cd.yml)",
        ],
        evidencePath: ".github/workflows/ci-cd.yml",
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
        status: "planned",
        tracingAndObservability: [
          "Existing CloudWatch logs and HTTP /health gate reusable for model service telemetry",
        ],
        promptAndModelVersioning: [
          "Existing short-SHA Amazon ECR tagging reusable for immutable model and prompt releases",
        ],
        rollbackStrategy: [
          "Planned: sha256 digest promotion across ECR repos with automated rollback on health or eval failure",
        ],
        evidencePath: ".github/workflows/ci-cd.yml",
      },
    },
    tradeoffs: [
      {
        id: "cicd-rebuild-for-prod",
        title: {
          "pt-BR":
            "Build separado para prod em vez de promover digest validado",
          "en-US": "Separate prod build instead of promoting validated digest",
        },
        impact: {
          "pt-BR":
            "O artefato entregue em prod não é byte a byte o mesmo validado em dev.",
          "en-US":
            "The artifact shipped to prod is not byte-for-byte identical to the dev-tested image.",
        },
        mitigation: {
          "pt-BR":
            "Aplicar build once, promote by sha256 digest entre repositórios ECR.",
          "en-US":
            "Adopt build once, promote by sha256 digest across ECR repositories.",
        },
        layer: "ci_cd",
        severity: "high",
        knownGap: false,
        evidencePath: ".github/workflows/ci-cd.yml",
      },
      {
        id: "cicd-fixed-sleep-health",
        title: {
          "pt-BR": "Espera fixa (`sleep 60`) antes do health check",
          "en-US": "Fixed `sleep 60` wait before running health check",
        },
        impact: {
          "pt-BR":
            "Aumenta lead time e pode falhar caso o warmup exceda 60 segundos.",
          "en-US":
            "Increases lead time and can flake if warmup exceeds 60 seconds.",
        },
        mitigation: {
          "pt-BR":
            "Substituir por polling com retry exponencial e timeout explícito.",
          "en-US": "Replace with bounded polling and exponential backoff.",
        },
        layer: "observability",
        severity: "medium",
        knownGap: false,
        evidencePath: ".github/workflows/ci-cd.yml",
      },
      {
        id: "cicd-root-single-stage-dockerfile",
        title: {
          "pt-BR": "Dockerfile roda como root e sem multi-stage",
          "en-US": "Dockerfile runs as root without multi-stage build",
        },
        impact: {
          "pt-BR":
            "Imagem maior e privilégio desnecessário no processo do container.",
          "en-US":
            "Larger image footprint and unnecessary container runtime privilege.",
        },
        mitigation: {
          "pt-BR":
            "Converter para multi-stage non-root com scan Trivy antes do push.",
          "en-US":
            "Convert to multi-stage non-root with a pre-push Trivy scan.",
        },
        layer: "security",
        severity: "medium",
        knownGap: true,
        evidencePath: "Dockerfile",
      },
    ],
    deploymentProof: {
      environment: "aws-multi-env",
      verificationMethod: {
        "pt-BR":
          "6 jobs encadeados no GitHub Actions com autenticação OIDC, deploy idempotente em dev e gate HTTP 200 em `/health` antes de prod.",
        "en-US":
          "6 chained GitHub Actions jobs with OIDC auth, idempotent dev deploy and HTTP 200 `/health` gate prior to prod.",
      },
      ciWorkflowPath: ".github/workflows/ci-cd.yml",
      containerHardening: ["Immutable short-SHA image tags"],
      supplyChainControls: [
        "OIDC federation (zero static AWS secrets)",
        "Separate IAM roles for dev and prod",
        "Tests gate container builds",
      ],
      evidenceUrl: repoEvidence(
        "aws-ci-cd-pipeline",
        ".github/workflows/ci-cd.yml",
      ),
    },
    metrics: {
      capturedPolicy: "verified-only",
      items: [
        {
          key: "pipeline_jobs",
          label: {
            "pt-BR": "Jobs encadeados no pipeline",
            "en-US": "Chained pipeline jobs",
          },
          value: 6,
          source: "verified-repo",
          evidencePath: ".github/workflows/ci-cd.yml",
        },
        {
          key: "static_aws_keys",
          label: {
            "pt-BR": "Chaves AWS estáticas",
            "en-US": "Static AWS keys",
          },
          value: 0,
          source: "verified-repo",
          evidencePath: ".github/workflows/ci-cd.yml",
        },
        {
          key: "environments_gated",
          label: {
            "pt-BR": "Ambientes com promoção condicionada",
            "en-US": "Gated environments",
          },
          value: 2,
          source: "verified-repo",
          evidencePath: ".github/workflows/ci-cd.yml",
        },
      ],
    },
    caseStudyRef: buildCaseStudyRef("aws-ci-cd-pipeline"),
  },
  {
    id: "projeto-korp",
    slug: korpCase.slug,
    shortTitle: korpCase.shortTitle,
    title: korpCase.title,
    summary: korpCase.tagline,
    problem: korpCase.problem,
    proves: korpCase.proves,
    repository: korpCase.repository,
    featured: false,
    updatedAt: "2026-03",
    complexityScore: 4,
    roleFitScore: 90,
    domain: "platform",
    stackLayers: ["backend", "infra", "ci_cd", "observability", "security"],
    roleTags: ["fullstack-devops", "platform-engineering", "sre-reliability"],
    stack: korpCase.stack,
    fullstack: {
      hasApplicationCode: true,
      architecturePattern: {
        "pt-BR":
          "Serviço HTTP em Go com reverse proxy NGINX e telemetria Prometheus",
        "en-US":
          "Go HTTP service behind NGINX reverse proxy with Prometheus telemetry",
      },
      languages: ["Go"],
      frameworks: ["Go net/http"],
      apis: [
        "HTTP JSON endpoint (/projeto-korp)",
        "Health (/health)",
        "Metrics (/metrics)",
      ],
      databases: [],
      auth: [],
      stateManagement: [
        "In-memory request counter metrics",
        "Graceful shutdown lifecycle",
      ],
      automatedTests: ["Go handler tests (main_test.go)"],
    },
    devops: {
      maturity: "hardened",
      ciCd: ["Ansible verifying playbook with end-to-end assertions"],
      iac: ["Ansible provisioning playbook", "Docker Compose stack"],
      containersAndOrchestration: [
        "Docker multi-stage static Go binary (CGO_ENABLED=0)",
        "Docker Compose with condition: service_healthy",
      ],
      authAndIdentity: [
        "Non-root container user",
        "Read-only root filesystem",
        "Loopback-only admin panels (127.0.0.1)",
      ],
      observability: [
        "Prometheus 5s scrape with 7d retention",
        "Grafana datasource and dashboard provisioned as code",
        "Health checks across all 4 containers",
      ],
      securityAndSupplyChain: [
        "Static Go binary with -trimpath",
        "Non-root + read-only rootfs",
        "NGINX server_tokens off",
        "Grafana login disabled and telemetry off",
      ],
      networking: [
        "Single public entrypoint on HTTP :80 (NGINX)",
        "External Docker bridge network managed by Ansible",
        "Loopback-bound Prometheus (:9090) and Grafana (:3000)",
      ],
    },
    aiMetadata: createDefaultAICapabilityProfile({
      "pt-BR":
        "Projeto focado em serviço Go, provisionamento Ansible e observabilidade Prometheus/Grafana, sem camadas de IA/LLM.",
      "en-US":
        "Project focused on Go HTTP service, Ansible provisioning and Prometheus/Grafana observability, with no AI/LLM layers.",
    }),
    tradeoffs: [
      {
        id: "korp-metrics-on-port-80",
        title: {
          "pt-BR": "NGINX encaminha `/metrics` pela porta 80",
          "en-US": "NGINX forwards `/metrics` on port 80",
        },
        impact: {
          "pt-BR":
            "Métricas internas ficam acessíveis no mesmo listener público da aplicação.",
          "en-US":
            "Internal metrics remain reachable on the same public listener as the app.",
        },
        mitigation: {
          "pt-BR":
            "Criar location dedicada bloqueando acesso externo a `/metrics` e habilitar TLS.",
          "en-US":
            "Add a dedicated location restricting `/metrics` to internal traffic and enable TLS.",
        },
        layer: "security",
        severity: "medium",
        knownGap: false,
        evidencePath: "nginx/conf.d/default.conf",
      },
      {
        id: "korp-single-host-coupling",
        title: {
          "pt-BR": "Host único e rede externa acoplada ao Ansible",
          "en-US": "Single host and external network coupled to Ansible",
        },
        impact: {
          "pt-BR":
            "Ambiente reprodutível, mas sem alta disponibilidade e exige playbook para subir rede.",
          "en-US":
            "Reproducible environment without HA, requiring the playbook to create the network.",
        },
        mitigation: {
          "pt-BR":
            "Publicar imagem por SHA e migrar orquestração para ambiente multi-nó em produção.",
          "en-US":
            "Publish immutable SHA images and migrate orchestration to a multi-node target in production.",
        },
        layer: "infra",
        severity: "low",
        knownGap: false,
        evidencePath: "compose.yaml",
      },
    ],
    deploymentProof: {
      environment: "local-lab",
      verificationMethod: {
        "pt-BR":
          "Playbook Ansible instala dependências, sobe Compose com `--wait` e valida `/health`, contrato JSON, target `up==1` no Prometheus e dashboard no Grafana.",
        "en-US":
          "Ansible playbook installs dependencies, starts Compose with `--wait` and asserts `/health`, JSON contract, Prometheus `up==1` and Grafana dashboard presence.",
      },
      iacPath: "ansible/playbook.yml",
      containerHardening: [
        "Multi-stage static Go binary",
        "Non-root user",
        "Read-only rootfs",
        "HEALTHCHECK on all 4 services",
      ],
      supplyChainControls: [
        "Pinned nginx alpine version",
        "Explicit trimpath static build",
      ],
      reproducibleCommand: "ansible-playbook ansible/playbook.yml",
      evidenceUrl: repoEvidence("projeto-korp", "ansible/playbook.yml"),
    },
    metrics: {
      capturedPolicy: "verified-only",
      items: [
        {
          key: "services_with_healthcheck",
          label: {
            "pt-BR": "Serviços com healthcheck",
            "en-US": "Services with health checks",
          },
          value: 4,
          source: "verified-repo",
          evidencePath: "compose.yaml",
        },
        {
          key: "scrape_interval_seconds",
          label: {
            "pt-BR": "Intervalo de scrape Prometheus",
            "en-US": "Prometheus scrape interval",
          },
          value: 5,
          unit: "s",
          source: "verified-repo",
          evidencePath: "prometheus/prometheus.yml",
        },
        {
          key: "public_ports",
          label: {
            "pt-BR": "Portas públicas expostas",
            "en-US": "Public ports exposed",
          },
          value: 1,
          source: "verified-repo",
          evidencePath: "compose.yaml",
        },
      ],
    },
    caseStudyRef: buildCaseStudyRef("projeto-korp"),
  },
  {
    id: "kubernetes-application-stack",
    slug: k8sCase.slug,
    shortTitle: k8sCase.shortTitle,
    title: k8sCase.title,
    summary: k8sCase.tagline,
    problem: k8sCase.problem,
    proves: k8sCase.proves,
    repository: k8sCase.repository,
    featured: false,
    updatedAt: "2026-02",
    complexityScore: 4,
    roleFitScore: 89,
    domain: "orchestration",
    stackLayers: ["backend", "infra", "observability", "security"],
    roleTags: ["fullstack-devops", "platform-engineering", "sre-reliability"],
    stack: k8sCase.stack,
    fullstack: {
      hasApplicationCode: true,
      architecturePattern: {
        "pt-BR":
          "API FastAPI conectada a PostgreSQL 15 via DNS entre namespaces Kubernetes",
        "en-US":
          "FastAPI service connected to PostgreSQL 15 through cross-namespace Kubernetes DNS",
      },
      languages: ["Python"],
      frameworks: ["FastAPI"],
      apis: ["REST API", "Status probe endpoint (/status)"],
      databases: ["PostgreSQL 15"],
      auth: [],
      stateManagement: ["Externalized ConfigMap + Secret env injection"],
      automatedTests: [],
    },
    devops: {
      maturity: "operational",
      ciCd: [],
      iac: [
        "Declarative Kubernetes YAML manifests",
        "Kind cluster topology config",
      ],
      containersAndOrchestration: [
        "Kubernetes (Kind: 1 control-plane + 2 workers)",
        "Deployments + ClusterIP Services",
        "HPA autoscaling/v2 (CPU 65%, 1 to 5 replicas)",
        "PV / PVC persistence",
      ],
      authAndIdentity: [
        "Secrets excluded from Git (*.example.yaml templates only)",
      ],
      observability: [
        "Liveness and readiness probes",
        "CPU requests/limits enabling metrics-server HPA",
      ],
      securityAndSupplyChain: [
        "Namespace isolation (desafio-api vs desafio-db)",
        "No committed Secret values in Git",
      ],
      networking: [
        "Cross-namespace FQDN service discovery (postgres-svc.desafio-db.svc.cluster.local)",
        "ClusterIP internal routing",
      ],
    },
    aiMetadata: createDefaultAICapabilityProfile({
      "pt-BR":
        "Laboratório focado em orquestração Kubernetes (Kind), isolamento de namespaces e HPA, sem camadas de IA/LLM.",
      "en-US":
        "Lab focused on Kubernetes (Kind) orchestration, namespace isolation and HPA autoscaling, with no AI/LLM layers.",
    }),
    tradeoffs: [
      {
        id: "k8s-fastapi-status-probe-bug",
        title: {
          "pt-BR": "Bug no `/status` retorna HTTP 200 em vez de 500/503",
          "en-US": "`/status` bug returns HTTP 200 instead of 500/503",
        },
        impact: {
          "pt-BR":
            "FastAPI serializa tupla `({...}, 500)` como lista JSON com HTTP 200, impedindo os probes de detectar queda do banco.",
          "en-US":
            "FastAPI serializes tuple `({...}, 500)` as a JSON list with HTTP 200, preventing probes from detecting DB failure.",
        },
        mitigation: {
          "pt-BR":
            "Retornar `JSONResponse(status_code=503)` e separar liveness (processo) de readiness (dependências).",
          "en-US":
            "Return `JSONResponse(status_code=503)` and split liveness (process) from readiness (dependencies).",
        },
        layer: "observability",
        severity: "high",
        knownGap: true,
        evidencePath: "api/main.py",
      },
      {
        id: "k8s-postgres-deployment-hostpath",
        title: {
          "pt-BR": "PostgreSQL em Deployment com PV `hostPath`",
          "en-US": "PostgreSQL running as Deployment with `hostPath` PV",
        },
        impact: {
          "pt-BR":
            "Adequado apenas para laboratório Kind; não garante durabilidade multi-nó.",
          "en-US":
            "Suitable only for a Kind lab; does not guarantee multi-node durability.",
        },
        mitigation: {
          "pt-BR":
            "Adotar StatefulSet com StorageClass CSI ou banco gerenciado em produção.",
          "en-US":
            "Adopt a StatefulSet with CSI StorageClass or a managed database in production.",
        },
        layer: "infra",
        severity: "medium",
        knownGap: false,
        evidencePath: "db-pv.yaml",
      },
    ],
    deploymentProof: {
      environment: "local-lab",
      verificationMethod: {
        "pt-BR":
          "Cluster Kind 3 nós com namespaces isolados, HPA baseado em requests/limits e diagnóstico documentado de probes.",
        "en-US":
          "3-node Kind cluster with isolated namespaces, requests/limits-backed HPA and documented probe audit.",
      },
      iacPath: "kind-cluster.yaml",
      containerHardening: [
        "CPU and memory requests/limits",
        "Secrets excluded from Git",
      ],
      supplyChainControls: ["Template-only *.example.yaml secret manifests"],
      reproducibleCommand: "kind create cluster --config kind-cluster.yaml",
      evidenceUrl: repoEvidence(
        "kubernetes-application-stack",
        "api-deployment.yaml",
      ),
    },
    metrics: {
      capturedPolicy: "verified-only",
      items: [
        {
          key: "cluster_nodes",
          label: {
            "pt-BR": "Nós no cluster Kind",
            "en-US": "Kind cluster nodes",
          },
          value: 3,
          source: "verified-repo",
          evidencePath: "kind-cluster.yaml",
        },
        {
          key: "hpa_max_replicas",
          label: {
            "pt-BR": "Máximo de réplicas HPA",
            "en-US": "HPA max replicas",
          },
          value: 5,
          source: "verified-repo",
          evidencePath: "api-hpa.yaml",
        },
        {
          key: "hpa_cpu_target_pct",
          label: { "pt-BR": "Alvo de CPU no HPA", "en-US": "HPA CPU target" },
          value: 65,
          unit: "%",
          source: "verified-repo",
          evidencePath: "api-hpa.yaml",
        },
      ],
    },
    caseStudyRef: buildCaseStudyRef("kubernetes-application-stack"),
  },
  {
    id: "aws-multi-environment-iac",
    slug: iacCase.slug,
    shortTitle: iacCase.shortTitle,
    title: iacCase.title,
    summary: iacCase.tagline,
    problem: iacCase.problem,
    proves: iacCase.proves,
    repository: iacCase.repository,
    featured: false,
    updatedAt: "2026-02",
    complexityScore: 4,
    roleFitScore: 88,
    domain: "cloud-iac",
    stackLayers: ["infra", "observability", "security"],
    roleTags: ["cloud-infra", "platform-engineering", "devsecops"],
    stack: iacCase.stack,
    fullstack: {
      hasApplicationCode: false,
      architecturePattern: {
        "pt-BR":
          "Infraestrutura AWS multi-ambiente pronta para workloads HTTP atrás de ALB",
        "en-US":
          "Multi-environment AWS infrastructure ready for HTTP workloads behind an ALB",
      },
      languages: ["HCL (Terraform)", "Bash (user_data)"],
      frameworks: [],
      apis: ["ALB HTTP/HTTPS ingress with target health checks"],
      databases: ["DynamoDB (Terraform state lock)"],
      auth: [
        "AWS IAM instance profiles",
        "SSM Session Manager identity-based access",
      ],
      stateManagement: [
        "Isolated S3 remote state per environment + DynamoDB lock",
      ],
      automatedTests: [],
    },
    devops: {
      maturity: "hardened",
      ciCd: [],
      iac: [
        "Terraform (4 reusable modules: vpc, security_groups, alb, ec2)",
        "3 isolated environments (dev, staging, prod)",
        "Encrypted S3 remote state + DynamoDB locking",
      ],
      containersAndOrchestration: [
        "EC2 Auto Scaling Group (Amazon Linux 2023)",
        "create_before_destroy",
      ],
      authAndIdentity: [
        "SSH disabled in production (enable_ssh = false)",
        "AWS SSM Session Manager",
        "Mandatory IMDSv2",
      ],
      observability: [
        "CloudWatch CPU alarms driving +/-1 step scaling",
        "Detailed monitoring in prod",
        "ALB health checks and optional S3 access logs",
      ],
      securityAndSupplyChain: [
        "Encrypted gp3 EBS volumes",
        "Encrypted Terraform state",
        "No public IPs on EC2 instances",
        "ALB deletion protection in prod",
        "Mandatory cost/governance default_tags",
      ],
      networking: [
        "Multi-AZ VPC with public and private subnets",
        "Application Load Balancer in public subnets",
        "Configurable NAT Gateway egress",
      ],
    },
    aiMetadata: createDefaultAICapabilityProfile({
      "pt-BR":
        "Infraestrutura multi-ambiente em Terraform na AWS (dev, staging, prod), sem workloads de IA/LLM.",
      "en-US":
        "Multi-environment AWS Terraform infrastructure (dev, staging, prod), with no AI/LLM workloads.",
    }),
    tradeoffs: [
      {
        id: "iac-single-nat-spof",
        title: {
          "pt-BR": "NAT Gateway único por economia de custo",
          "en-US": "Single NAT Gateway to control cost",
        },
        impact: {
          "pt-BR":
            "Cria ponto único de falha de saída caso a AZ do NAT fique indisponível.",
          "en-US":
            "Introduces an egress single point of failure if the NAT AZ becomes unavailable.",
        },
        mitigation: {
          "pt-BR":
            "Provisionar um NAT Gateway por AZ em produção e adicionar VPC endpoints.",
          "en-US":
            "Provision one NAT Gateway per AZ in production and add VPC endpoints.",
        },
        layer: "infra",
        severity: "medium",
        knownGap: false,
        evidencePath: "terraform-project/modules/vpc/main.tf",
      },
      {
        id: "iac-dev-no-nat-egress-gap",
        title: {
          "pt-BR": "Dev sem NAT bloqueia `yum update` no `user_data`",
          "en-US": "Dev without NAT blocks `yum update` in `user_data`",
        },
        impact: {
          "pt-BR":
            "Subnets privadas sem rota de saída não alcançam repositórios de pacotes.",
          "en-US":
            "Private subnets without an egress route cannot reach package repositories.",
        },
        mitigation: {
          "pt-BR": "Adicionar VPC gateway endpoint para S3 ou AMI pré-baked.",
          "en-US": "Add an S3 VPC gateway endpoint or use a pre-baked AMI.",
        },
        layer: "infra",
        severity: "medium",
        knownGap: true,
        evidencePath: "terraform-project/environments/dev/main.tf",
      },
      {
        id: "iac-secret-in-state",
        title: {
          "pt-BR": "Segredo lido via data source fica gravado no state",
          "en-US":
            "Secret read through data source is persisted in Terraform state",
        },
        impact: {
          "pt-BR":
            "Qualquer leitor do state consegue inspecionar o valor do segredo.",
          "en-US":
            "Anyone with state read access can inspect the secret value.",
        },
        mitigation: {
          "pt-BR":
            "Manter state criptografado com acesso IAM restrito e buscar segredo em runtime pela aplicação.",
          "en-US":
            "Keep state encrypted with strict IAM policy and fetch secrets at runtime in the workload.",
        },
        layer: "security",
        severity: "high",
        knownGap: false,
        evidencePath: "terraform-project/environments/prod/main.tf",
      },
    ],
    deploymentProof: {
      environment: "aws-multi-env",
      verificationMethod: {
        "pt-BR":
          "Módulos Terraform separados por ambiente com backend S3 criptografado + lock DynamoDB e parâmetros explícitos entre dev, staging e prod.",
        "en-US":
          "Per-environment Terraform roots with encrypted S3 backend + DynamoDB locking and explicit parameter diffs across dev, staging and prod.",
      },
      iacPath: "terraform-project/environments/prod/main.tf",
      containerHardening: [
        "IMDSv2 enforced",
        "Encrypted gp3 EBS",
        "Private subnets with no public IP",
      ],
      supplyChainControls: [
        "Remote state encryption + lock",
        "Zero SSH in prod (SSM only)",
        "Explicit governance default_tags",
      ],
      reproducibleCommand:
        "terraform -chdir=terraform-project/environments/prod validate",
      evidenceUrl: repoEvidence(
        "aws-multi-environment-iac",
        "terraform-project/environments/prod/main.tf",
      ),
    },
    metrics: {
      capturedPolicy: "verified-only",
      items: [
        {
          key: "reusable_modules",
          label: {
            "pt-BR": "Módulos Terraform reutilizáveis",
            "en-US": "Reusable Terraform modules",
          },
          value: 4,
          source: "verified-repo",
          evidencePath: "terraform-project/modules/ec2/main.tf",
        },
        {
          key: "isolated_environments",
          label: {
            "pt-BR": "Ambientes com state isolado",
            "en-US": "Isolated-state environments",
          },
          value: 3,
          source: "verified-repo",
          evidencePath: "terraform-project/environments/prod/main.tf",
        },
        {
          key: "prod_ssh_enabled",
          label: {
            "pt-BR": "SSH habilitado em produção",
            "en-US": "SSH enabled in production",
          },
          value: false,
          source: "verified-repo",
          evidencePath: "terraform-project/environments/prod/main.tf",
        },
      ],
    },
    caseStudyRef: buildCaseStudyRef("aws-multi-environment-iac"),
  },
];

export function getProjectBySlug(slug: string): Project | undefined {
  return projectsCatalog.find((project) => project.slug === slug);
}

/**
 * Validates the bundled catalog at call time so build scripts and CI tests fail
 * loudly if any dataset entry drifts from the strict domain contract.
 */
export function assertValidProjectsCatalog(): readonly Project[] {
  const result = validateProjectCatalog(projectsCatalog);
  if (!result.ok) {
    const details = result.issues
      .map((issue) => `${issue.path} [${issue.code}]: ${issue.message}`)
      .join("\n");
    throw new Error(`Invalid projects catalog:\n${details}`);
  }
  if (projectsCatalog.length !== caseStudies.length) {
    throw new Error(
      `Catalog/caseStudy count mismatch: ${projectsCatalog.length} vs ${caseStudies.length}`,
    );
  }
  return result.data;
}

export function buildPortfolioManifest(): PortfolioManifest {
  const projects = assertValidProjectsCatalog();
  return {
    schemaVersion: "1.0.0",
    positioning: portfolioPositioning,
    projects,
    summary: computePortfolioSummary(projects, projects),
  };
}
