"use client";
/* eslint-disable @next/next/no-img-element */

import type { Project } from "@/domain";
import { withBasePath } from "@/i18n/config";
import type { Locale } from "@/types";

type ScreenTheme = {
  readonly url: string;
  readonly branch: string;
  readonly badge: string;
  readonly accent: string;
  readonly file: string;
  readonly code: readonly string[];
  readonly terminalTitle: string;
  readonly terminalLines: readonly {
    readonly prefix: string;
    readonly text: string;
    readonly tone?: "ok" | "accent" | "muted";
  }[];
  readonly modules: readonly {
    readonly label: string;
    readonly detail: string;
  }[];
};

const SCREENS: Record<string, ScreenTheme> = {
  flowstock: {
    url: "https://flowstock.app/inventory",
    branch: "main · fullstack",
    badge: "REACT + FASTAPI + PG17",
    accent: "#6ee7b7",
    file: "apps/api/modules/identity/session.py",
    code: [
      "class SessionService:",
      "  async def authenticate(self, req: LoginDTO) -> Session:",
      "    user = await self.users.verify_credentials(req)",
      "    token = secrets.token_urlsafe(32)",
      "    await self.sessions.store_hashed(token, user.role)",
      "    return Session(rbac=user.role, csrf=True, secure=True)",
    ],
    terminalTitle: "ci-cd // trivy + sbom + pytest",
    terminalLines: [
      { prefix: "$", text: "pytest tests/api && npm run build", tone: "muted" },
      {
        prefix: "OK",
        text: "REST /api/* + opaque session RBAC verified",
        tone: "ok",
      },
      {
        prefix: "OK",
        text: "PostgreSQL 17 + Alembic migrations synced",
        tone: "ok",
      },
      {
        prefix: "OK",
        text: "Trivy scan + SBOM + Prometheus /metrics active",
        tone: "ok",
      },
      {
        prefix: "AI",
        text: "RAG / Guardrails / LLMOps architecture: planned",
        tone: "accent",
      },
    ],
    modules: [
      { label: "FRONTEND", detail: "React · TypeScript · SPA" },
      { label: "BACKEND", detail: "Python · FastAPI · RBAC" },
      { label: "DATA & OPS", detail: "PostgreSQL 17 · Caddy · Docker" },
    ],
  },
  "projeto-korp": {
    url: "https://korp.internal/metrics",
    branch: "main · go + ansible",
    badge: "GO + PROMETHEUS + GRAFANA",
    accent: "#93c5fd",
    file: "cmd/server/handlers/health.go",
    code: [
      "func (s *Server) HealthHandler(w http.ResponseWriter, r *http.Request) {",
      '  metrics.HTTPRequestsTotal.WithLabelValues("/health", "200").Inc()',
      '  w.Header().Set("Content-Type", "application/json")',
      '  _ = json.NewEncoder(w).Encode(Status{State: "ready", Proxy: "nginx"})',
      "}",
    ],
    terminalTitle: "ansible-playbook // deploy + observe",
    terminalLines: [
      {
        prefix: "$",
        text: "ansible-playbook site.yml --check --diff",
        tone: "muted",
      },
      {
        prefix: "OK",
        text: "Go HTTP service containerized (Docker)",
        tone: "ok",
      },
      {
        prefix: "OK",
        text: "NGINX reverse proxy routing verified",
        tone: "ok",
      },
      {
        prefix: "OK",
        text: "Prometheus scrape /metrics @ 5s + Grafana boards",
        tone: "ok",
      },
    ],
    modules: [
      { label: "SERVICE", detail: "Go · HTTP API · /metrics" },
      { label: "AUTOMATION", detail: "Ansible · Docker Compose" },
      { label: "TELEMETRY", detail: "Prometheus · Grafana · NGINX" },
    ],
  },
  "aws-multi-environment-iac": {
    url: "aws://multi-env/terraform-state",
    branch: "env/dev · staging · prod",
    badge: "TERRAFORM + AWS + IMDSv2",
    accent: "#fcd34d",
    file: "infra/modules/compute/main.tf",
    code: [
      'module "app_cluster" {',
      '  source          = "../../modules/network-compute"',
      "  environment     = var.env  # dev | staging | prod",
      "  enable_ssh      = false    # least-privilege default",
      '  metadata_imdsv2 = "required"',
      "}",
    ],
    terminalTitle: "terraform // validate & plan",
    terminalLines: [
      {
        prefix: "$",
        text: "terraform fmt -check && terraform validate",
        tone: "muted",
      },
      {
        prefix: "OK",
        text: "Isolated VPC, subnets & IAM boundaries per env",
        tone: "ok",
      },
      {
        prefix: "OK",
        text: "Zero SSH in prod · IMDSv2 enforced · CloudWatch",
        tone: "ok",
      },
      {
        prefix: "OK",
        text: "Modular IaC ready for reproducible rollouts",
        tone: "ok",
      },
    ],
    modules: [
      { label: "CLOUD", detail: "AWS VPC · IAM · CloudWatch" },
      { label: "IAC", detail: "Terraform Modules · Multi-Env" },
      { label: "SECURITY", detail: "Zero SSH · IMDSv2 · Least Priv" },
    ],
  },
  "aws-ci-cd-pipeline": {
    url: "github.com/DavidDevd/aws-ci-cd-pipeline/actions",
    branch: "main · keyless oidc",
    badge: "FASTAPI + GITHUB ACTIONS + OIDC",
    accent: "#a7f3d0",
    file: ".github/workflows/deploy.yml",
    code: [
      "permissions:",
      "  id-token: write   # Keyless AWS OIDC federation",
      "  contents: read",
      "jobs:",
      "  test_and_lint: { runs-on: ubuntu-latest }",
      "  deploy_dev:    { needs: [test_and_lint] }",
      "  promote_prod:  { needs: [deploy_dev, smoke_test] }",
    ],
    terminalTitle: "github-actions // gated delivery",
    terminalLines: [
      {
        prefix: "$",
        text: "gh run watch --exit-status",
        tone: "muted",
      },
      {
        prefix: "OK",
        text: "Stage 1: FastAPI unit tests & lint passed",
        tone: "ok",
      },
      {
        prefix: "OK",
        text: "Stage 2: Short-lived AWS OIDC token (no static keys)",
        tone: "ok",
      },
      {
        prefix: "OK",
        text: "Stage 3: Dev health gate -> Prod promotion ready",
        tone: "ok",
      },
    ],
    modules: [
      { label: "APPLICATION", detail: "Python · FastAPI · Docker" },
      { label: "AUTH", detail: "GitHub OIDC · Zero Static Keys" },
      { label: "DELIVERY", detail: "Test -> Dev Gate -> Prod" },
    ],
  },
  "kubernetes-application-stack": {
    url: "k8s://cluster/namespace/app-stack",
    branch: "manifests · hardened",
    badge: "KUBERNETES + FASTAPI + POSTGRES",
    accent: "#67e8f9",
    file: "k8s/api-deployment.yaml",
    code: [
      "securityContext:",
      "  runAsNonRoot: true",
      "  readOnlyRootFilesystem: true",
      "readinessProbe:",
      "  httpGet: { path: /health/ready, port: 8000 }",
      "autoscaling: { minReplicas: 2, maxReplicas: 6 }",
    ],
    terminalTitle: "kubectl // cluster state",
    terminalLines: [
      { prefix: "$", text: "kubectl get deploy,svc,hpa -n app", tone: "muted" },
      {
        prefix: "OK",
        text: "api-fastapi     READY 2/2   readOnlyRootFS=true",
        tone: "ok",
      },
      {
        prefix: "OK",
        text: "postgres-db     READY 1/1   persistent volume",
        tone: "ok",
      },
      {
        prefix: "OK",
        text: "probes + HPA + network isolation configured",
        tone: "ok",
      },
    ],
    modules: [
      { label: "API TIER", detail: "FastAPI · Non-Root Containers" },
      { label: "ORCHESTRATION", detail: "Kubernetes · Probes · HPA" },
      { label: "PERSISTENCE", detail: "PostgreSQL · Stateful Config" },
    ],
  },
};

export function LiveSiteLaptopPreview({ locale }: { locale: Locale }) {
  return (
    <div
      className="flex size-full flex-col bg-[#050807] font-mono text-[#f1f4f2]"
      style={{ fontSize: "12px" }}
    >
      {/* Top Browser Window Bar */}
      <div className="flex h-[38px] shrink-0 items-center justify-between border-b border-[#1c352a] bg-[#0c1713] px-4">
        <div className="flex items-center gap-2">
          <span className="size-2.5 rounded-full bg-[#ff5f56]" />
          <span className="size-2.5 rounded-full bg-[#ffbd2e]" />
          <span className="size-2.5 rounded-full bg-[#27c93f]" />
          <span className="ml-3 rounded bg-[#13261f] px-3 py-1 text-[11px] text-[#cfeee0]">
            https://vdstelecom.com.br/
          </span>
        </div>
        <div className="flex items-center gap-2.5">
          <span className="rounded bg-[#13261f] px-2.5 py-0.5 text-[10px] text-[#8db8a4]">
            NEXT.JS · TAILWIND
          </span>
          <span className="rounded bg-[#2bd46b] px-2.5 py-0.5 text-[10px] font-bold text-[#041209]">
            ● LIVE IN PROD
          </span>
        </div>
      </div>

      {/* Real Live Website Screenshot */}
      <div className="relative min-h-0 flex-1 overflow-hidden bg-[#050807]">
        <img
          src={withBasePath("/images/vds-telecom-preview.webp")}
          alt={
            locale === "pt-BR"
              ? "Prévia real do site em produção da VDS.NET (vdstelecom.com.br)"
              : "Live production website preview for VDS.NET (vdstelecom.com.br)"
          }
          className="size-full object-cover object-top"
          loading="lazy"
          decoding="async"
        />
      </div>

      {/* Bottom Production Telemetry Bar */}
      <div className="flex h-[30px] shrink-0 items-center justify-between border-t border-[#1c352a] bg-[#0e241b] px-4 text-[10.5px] text-[#b9e6cf]">
        <span>
          VDS.NET // SIMÕES FILHO · SÃO CAETANO · CAMAÇARI · FTTH 100% FIBRA
        </span>
        <span>
          {locale === "pt-BR"
            ? "CLIQUE NA TELA PARA PRÓXIMO PROJETO"
            : "CLICK SCREEN FOR NEXT PROJECT"}
        </span>
      </div>
    </div>
  );
}

export function LaptopScreenPreview({
  project,
  locale,
}: {
  project: Project;
  locale: Locale;
}) {
  const screen = SCREENS[project.slug] ?? SCREENS.flowstock;

  return (
    <div
      className="flex size-full flex-col bg-[#080d0b] font-mono text-[#eaf4ef]"
      style={{ fontSize: "12px" }}
    >
      {/* Top OS / Browser Window Bar */}
      <div className="flex h-[38px] shrink-0 items-center justify-between border-b border-[#1c352a] bg-[#0c1713] px-4">
        <div className="flex items-center gap-2">
          <span className="size-2.5 rounded-full bg-[#ff5f56]" />
          <span className="size-2.5 rounded-full bg-[#ffbd2e]" />
          <span className="size-2.5 rounded-full bg-[#27c93f]" />
          <span className="ml-3 rounded bg-[#13261f] px-3 py-1 text-[11px] text-[#b9daca]">
            {screen.url}
          </span>
        </div>
        <div className="flex items-center gap-2.5">
          <span className="rounded bg-[#13261f] px-2.5 py-0.5 text-[10px] text-[#8db8a4]">
            {screen.branch}
          </span>
          <span
            className="rounded px-2.5 py-0.5 text-[10px] font-semibold text-[#08120e]"
            style={{ backgroundColor: screen.accent }}
          >
            {screen.badge}
          </span>
        </div>
      </div>

      {/* Main Developer Workspace Grid */}
      <div className="grid min-h-0 flex-1 grid-cols-[1.15fr_0.85fr] gap-4 p-5">
        {/* Left: Code Editor + Architecture Modules */}
        <div className="flex min-h-0 flex-col gap-4">
          <div className="flex flex-1 flex-col overflow-hidden rounded-md border border-[#1d392d] bg-[#0b1410]">
            <div className="flex items-center justify-between border-b border-[#193026] bg-[#101e18] px-3.5 py-2 text-[11px] text-[#a7c9b8]">
              <span>{screen.file}</span>
              <span className="text-[#6ee7b7]">UTF-8 · VERIFIED</span>
            </div>
            <pre className="flex-1 overflow-hidden p-4 text-[12px] leading-[1.65] text-[#dcefe5]">
              {screen.code.map((line, i) => (
                <div key={line} className="flex gap-3.5">
                  <span className="w-4 select-none text-right text-[#46725e]">
                    {i + 1}
                  </span>
                  <span className="truncate">{line}</span>
                </div>
              ))}
            </pre>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {screen.modules.map((mod) => (
              <div
                key={mod.label}
                className="rounded-md border border-[#1d392d] bg-[#0e1a15] p-3"
              >
                <div
                  className="text-[10px] font-semibold tracking-wider"
                  style={{ color: screen.accent }}
                >
                  {mod.label}
                </div>
                <div className="mt-1 font-sans text-[12px] font-medium leading-snug text-[#eef7f2]">
                  {mod.detail}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Live Verification Terminal + Project Summary */}
        <div className="flex min-h-0 flex-col gap-4">
          <div className="rounded-md border border-[#1d392d] bg-[#0e1b16] p-4">
            <div className="text-[10px] uppercase tracking-[0.14em] text-[#86b49e]">
              {locale === "pt-BR"
                ? "ARQUITETURA & ESCOPO"
                : "ARCHITECTURE & SCOPE"}
            </div>
            <div className="mt-1.5 font-sans text-[19px] font-bold leading-tight text-white">
              {project.title[locale]}
            </div>
            <div className="mt-1.5 font-sans text-[12.5px] leading-snug text-[#bddbcf]">
              {project.fullstack.architecturePattern[locale]}
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {project.stack.slice(0, 6).map((tech) => (
                <span
                  key={tech}
                  className="rounded border border-[#244939] bg-[#09120f] px-2 py-0.5 text-[10px] text-[#cfeee0]"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-1 flex-col overflow-hidden rounded-md border border-[#1d392d] bg-[#070d0b]">
            <div className="flex items-center justify-between border-b border-[#193026] bg-[#0f1d17] px-3.5 py-2 text-[10.5px] text-[#98c1ae]">
              <span>{screen.terminalTitle}</span>
              <span className="text-[#6ee7b7]">● LIVE</span>
            </div>
            <div className="flex-1 space-y-2.5 p-3.5 text-[11.5px] leading-snug">
              {screen.terminalLines.map((row) => (
                <div key={row.text} className="flex items-start gap-2.5">
                  <span
                    className={
                      row.tone === "ok"
                        ? "shrink-0 rounded bg-[#143d2c] px-1.5 py-0.5 text-[10px] font-semibold text-[#6ee7b7]"
                        : row.tone === "accent"
                          ? "shrink-0 rounded bg-[#3b2e14] px-1.5 py-0.5 text-[10px] font-semibold text-[#fcd34d]"
                          : "shrink-0 text-[#6e9683]"
                    }
                  >
                    {row.prefix}
                  </span>
                  <span
                    className={
                      row.tone === "muted" ? "text-[#8db8a4]" : "text-[#e5f3ec]"
                    }
                  >
                    {row.text}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom IDE Status Bar */}
      <div className="flex h-[28px] shrink-0 items-center justify-between border-t border-[#1c352a] bg-[#0e241b] px-4 text-[10.5px] text-[#a7d4bf]">
        <span>
          PAULO RAMOS // FULLSTACK · DEVOPS · AI ({project.devops.maturity})
        </span>
        <span>
          {locale === "pt-BR"
            ? "CLIQUE NA TELA PARA PRÓXIMO PROJETO"
            : "CLICK SCREEN FOR NEXT PROJECT"}
        </span>
      </div>
    </div>
  );
}
