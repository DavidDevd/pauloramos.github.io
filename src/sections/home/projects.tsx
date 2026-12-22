"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArchitectureDiagram } from "@/components/diagram/architecture-diagram";
import { SectionIntro } from "@/components/home/section-intro";
import { Icon } from "@/components/icons/icon";
import { getCaseStudyBySlug } from "@/data/case-studies";
import { caseCopy, homeCopy } from "@/data/copy";
import {
  AI_LAYERS,
  AI_CAPABILITY_STATUSES,
  getActiveAIFilters,
  selectProjectAIProfile,
  STACK_LAYERS,
  PROJECT_DOMAINS,
  DEVOPS_MATURITY_LEVELS,
  AI_PROJECT_SORT_OPTIONS,
  type Locale,
  type DevOpsMaturityLevel,
  type Project,
  type ProjectSortBy,
} from "@/domain";
import { usePortfolioCatalog } from "@/hooks/use-portfolio-catalog";
import { withBasePath } from "@/i18n/config";
import { cn } from "@/lib/utils";
import { aiLabels } from "../ai-labels";

const control =
  "mt-1.5 block min-h-11 w-full rounded-md border border-line-strong bg-bg px-3.5 text-sm text-fg placeholder:text-muted/70 transition-colors hover:border-signal/60 focus:border-signal";
const chip =
  "inline-flex min-h-9 items-center gap-2 rounded-md border border-line-strong bg-bg/80 px-3 font-mono text-xs text-fg transition-all hover:border-signal/70 hover:text-signal aria-pressed:border-signal aria-pressed:bg-signal aria-pressed:text-signal-fg motion-safe:active:scale-95";
const actionLink =
  "inline-flex min-h-10 items-center gap-2 rounded-md font-medium text-signal underline decoration-signal/40 underline-offset-4 transition-colors hover:decoration-signal";

function ProjectCard({
  project,
  index,
  locale,
  ai,
}: {
  project: Project;
  index: number;
  locale: Locale;
  ai?: ReactNode;
}) {
  const copy = homeCopy[locale].projects;
  const study = project.featured ? getCaseStudyBySlug(project.slug) : undefined;
  const text = caseCopy[locale];
  const code = String(index + 1).padStart(2, "0");

  return (
    <article className="gp-card group min-w-0 rounded-md p-6 sm:p-7">
      <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-muted">
        <span className="rounded bg-raised px-2 py-0.5 text-fg">{code}</span>
        <span
          className={cn(
            "rounded border px-2 py-0.5 font-medium",
            project.fullstack.hasApplicationCode
              ? "border-signal/45 bg-signal/10 text-signal"
              : "border-pulse/40 bg-pulse/10 text-pulse",
          )}
        >
          {project.fullstack.hasApplicationCode
            ? "Fullstack + DevOps"
            : "DevOps & Cloud"}
        </span>
        <span className="rounded border border-line-strong bg-bg px-2 py-0.5 text-muted">
          {project.devops.maturity}
        </span>
        {ai}
        <time className="ml-auto text-muted" dateTime={project.updatedAt}>
          {project.updatedAt}
        </time>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-10">
        <div className="min-w-0">
          <h3 className="font-display text-2xl font-bold tracking-tight text-fg transition-colors group-hover:text-signal sm:text-[1.75rem]">
            {project.title[locale]}
          </h3>
          <p className="mt-2 font-mono text-xs leading-relaxed text-pulse">
            {project.fullstack.architecturePattern[locale]}
          </p>
          <p className="mt-3 max-w-prose text-base leading-relaxed text-muted">
            {project.summary[locale]}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm sm:text-base">
            <a
              className="inline-flex min-h-10 items-center gap-2 rounded-md bg-signal px-4 py-2 text-sm font-semibold text-signal-fg transition-all hover:bg-[#3CF5FF] hover:shadow-[2px_2px_0_0_rgb(var(--glitch)/0.45)]"
              href={withBasePath(project.caseStudyRef.paths[locale])}
            >
              {copy.read}
              <span className="sr-only">: {project.title[locale]}</span>
              <span
                aria-hidden="true"
                className="motion-safe:transition-transform motion-safe:duration-150 motion-safe:group-hover:translate-x-1"
              >
                →
              </span>
            </a>
            <a
              className={actionLink}
              href={project.repository}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Icon name="github" className="size-4" />
              {copy.repository}
              <span className="sr-only">: {project.shortTitle}</span>
            </a>
          </div>
        </div>

        <div className="flex min-w-0 flex-col justify-between gap-4 rounded-md border border-line bg-bg/70 p-4 sm:p-5">
          <div>
            <p className="font-mono text-[0.7rem] uppercase tracking-[0.12em] text-muted">
              {copy.proves}
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-fg/90">
              {project.proves[locale]}
            </p>
          </div>
          <ul
            aria-label={text.stack}
            className="flex flex-wrap gap-1.5 border-t border-line pt-3"
          >
            {project.stack.map((item) => (
              <li
                key={item}
                className="rounded border border-line-strong bg-surface px-2 py-0.5 font-mono text-[0.72rem] text-muted"
              >
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {study && (
        <details className="mt-6 overflow-hidden rounded-md border border-line-strong bg-bg/85">
          <summary className="flex cursor-pointer items-center justify-between gap-3 px-4 py-3 font-mono text-xs uppercase tracking-[0.12em] text-fg transition-colors hover:bg-raised hover:text-signal">
            <span>
              {text.architecture} · {project.shortTitle}
            </span>
            <span className="text-muted">{copy.architectureLabel}</span>
          </summary>
          <div className="border-t border-line p-4 sm:p-5">
            <dl className="mb-6 grid gap-5 md:grid-cols-2">
              {[
                [copy.problem, project.problem[locale]],
                [copy.proves, project.proves[locale]],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-md border border-line bg-surface/80 p-4"
                >
                  <dt className="font-mono text-xs uppercase tracking-[0.1em] text-signal">
                    {label}
                  </dt>
                  <dd className="mt-1.5 text-sm leading-relaxed text-muted">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
            <ArchitectureDiagram
              diagram={study.diagram}
              repository={project.repository}
              locale={locale}
              text={{
                hint: copy.diagramHint,
                openFile: text.openFile,
                diagramLabel: text.diagramLabel,
                componentList: text.componentList,
              }}
            />
          </div>
        </details>
      )}
    </article>
  );
}

export function Projects({ locale }: { locale: Locale }) {
  // The catalog hook hydrates on mount. Restore history entries without resetting on anchor changes.
  const lastSearch = useRef("");
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    function restore() {
      if (window.location.search !== lastSearch.current)
        setRevision((value) => value + 1);
    }
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, []);
  return <Catalog key={revision} locale={locale} lastSearch={lastSearch} />;
}

function Catalog({
  locale,
  lastSearch,
}: {
  locale: Locale;
  lastSearch: { current: string };
}) {
  const pt = locale === "pt-BR";
  const copy = homeCopy[locale].projects;
  const {
    state,
    aiDistribution,
    projectsWithAI,
    status,
    projects,
    summary,
    actions,
    activeFilterCount,
    error,
    fallbackUsed,
  } = usePortfolioCatalog({
    locale,
    syncWithUrl: true,
    hydrateFromEndpoint: true,
  });
  const { filters } = state;
  const ai = getActiveAIFilters(filters);
  const labels = aiLabels(locale);
  const [draft, setDraft] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  // The hook reads the URL on mount. Preserve other query parameters and section anchors.
  useEffect(() => {
    if (!ready) return;
    const url = new URL(window.location.href);
    const params = actions.getShareableSearchParams();
    for (const key of [
      "q",
      "layers",
      "match",
      "domains",
      "maturity",
      "roles",
      "stack",
      "fullstack",
      "aiLayers",
      "aiStatus",
      "rag",
      "guardrails",
      "sort",
      "dir",
    ]) {
      const value = params.get(key);
      if (value === null) url.searchParams.delete(key);
      else url.searchParams.set(key, value);
    }
    if (url.href !== window.location.href)
      window.history.replaceState(window.history.state, "", url);
    lastSearch.current = url.search;
  }, [ready, actions, lastSearch]);

  const layers = {
    frontend: "Frontend",
    backend: "Backend",
    infra: "Infra",
    ci_cd: "CI/CD",
    observability: pt ? "Observabilidade" : "Observability",
    security: pt ? "Segurança" : "Security",
  };
  const domains = {
    "fullstack-ops": "Fullstack + Ops",
    platform: pt ? "Plataforma" : "Platform",
    "cloud-iac": "Cloud / IaC",
    delivery: pt ? "Entrega" : "Delivery",
    orchestration: pt ? "Orquestração" : "Orchestration",
  };
  const maturity = {
    foundational: pt ? "Básica" : "Foundational",
    operational: pt ? "Operacional" : "Operational",
    hardened: pt ? "Reforçada" : "Hardened",
    "production-grade": pt ? "Nível de produção" : "Production-grade",
  };
  const sort = {
    ai_maturity: pt ? "Maturidade de IA" : "AI maturity",
    relevance: pt ? "Relevância" : "Relevance",
    recency: pt ? "Mais recentes" : "Most recent",
    complexity: pt ? "Complexidade" : "Complexity",
    maturity: pt ? "Maturidade" : "Maturity",
    title: pt ? "Título" : "Title",
  };

  const reset = () => {
    setDraft(null);
    actions.resetFilters();
  };
  const busy = status === "loading" || status === "idle";

  return (
    <section
      id="projects"
      aria-labelledby="projects-title"
      className="border-t border-line py-20 sm:py-24"
    >
      <SectionIntro
        id="projects-title"
        eyebrow={copy.eyebrow}
        title={copy.title}
        description={copy.description}
      />

      <div className="mt-10 space-y-5 rounded-md border border-line-strong bg-surface/95 p-5 text-sm text-muted sm:p-6">
        <div className="grid gap-4 md:grid-cols-[2fr_1fr_1fr]">
          <label className="font-mono text-xs uppercase tracking-[0.08em] text-muted">
            {pt ? "Buscar projetos" : "Search projects"}
            <input
              type="search"
              className={control}
              placeholder="React, TypeScript, FastAPI, Kubernetes, AWS…"
              value={draft ?? filters.query}
              onChange={(e) => {
                setDraft(e.target.value);
                actions.setQuery(e.target.value);
              }}
            />
          </label>
          <label className="font-mono text-xs uppercase tracking-[0.08em] text-muted">
            {pt ? "Maturidade mínima" : "Minimum maturity"}
            <select
              className={control}
              value={filters.minMaturity ?? ""}
              onChange={(e) =>
                actions.setMinMaturity(
                  (e.target.value || null) as DevOpsMaturityLevel | null,
                )
              }
            >
              <option value="">{pt ? "Todas" : "All"}</option>
              {DEVOPS_MATURITY_LEVELS.map((key) => (
                <option key={key} value={key}>
                  {maturity[key]}
                </option>
              ))}
            </select>
          </label>
          <label className="font-mono text-xs uppercase tracking-[0.08em] text-muted">
            {pt ? "Ordenar por" : "Sort by"}
            <select
              className={control}
              value={filters.sortBy}
              onChange={(e) =>
                actions.setSort(
                  e.target.value as ProjectSortBy,
                  e.target.value === "title" ? "asc" : "desc",
                )
              }
            >
              {AI_PROJECT_SORT_OPTIONS.map((key) => (
                <option key={key} value={key}>
                  {sort[key]}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid gap-5 border-t border-line pt-5 lg:grid-cols-2">
          <fieldset>
            <legend className="mb-2.5 font-mono text-xs uppercase tracking-[0.08em] text-muted">
              {pt ? "Camadas" : "Layers"}
            </legend>
            <div className="flex flex-wrap gap-2">
              {STACK_LAYERS.map((key) => (
                <button
                  type="button"
                  key={key}
                  className={chip}
                  aria-pressed={filters.layers.includes(key)}
                  onClick={() => actions.toggleLayer(key)}
                >
                  {layers[key]}{" "}
                  <span className="opacity-75">
                    {summary.countByLayer[key]}
                  </span>
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-2.5 font-mono text-xs uppercase tracking-[0.08em] text-muted">
              {pt ? "Domínios" : "Domains"}
            </legend>
            <div className="flex flex-wrap gap-2">
              {PROJECT_DOMAINS.map((key) => (
                <button
                  type="button"
                  key={key}
                  className={chip}
                  aria-pressed={filters.domains.includes(key)}
                  onClick={() => actions.toggleDomain(key)}
                >
                  {domains[key]}
                </button>
              ))}
            </div>
          </fieldset>
        </div>

        <section
          aria-labelledby="ai-filters"
          className="space-y-4 rounded-md border border-line bg-bg/70 p-4"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3
              id="ai-filters"
              className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-fg"
            >
              <Icon name="sparkles" className="size-3.5 text-glitch" />
              {labels.name} / LLMOps
            </h3>
            <p className="font-mono text-xs text-muted">
              {pt ? "Verificada ou parcial" : "Verified or partial"} ·{" "}
              {projectsWithAI.length}
            </p>
          </div>

          <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
            <fieldset>
              <legend className="mb-2 font-mono text-[0.7rem] uppercase tracking-[0.08em] text-muted">
                {pt
                  ? "Pilares de IA, incluindo planos"
                  : "AI pillars, including plans"}
              </legend>
              <div className="flex flex-wrap gap-2">
                {AI_LAYERS.map((layer) => (
                  <button
                    key={layer}
                    className={chip}
                    type="button"
                    aria-pressed={ai.aiLayers.includes(layer)}
                    onClick={() => actions.toggleAILayer(layer)}
                  >
                    {labels.layers[layer]}{" "}
                    <span className="opacity-75">
                      {aiDistribution.countByAILayer[layer]}
                    </span>
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="mb-2 font-mono text-[0.7rem] uppercase tracking-[0.08em] text-muted">
                {pt ? "Status da IA" : "AI status"}
              </legend>
              <div className="flex flex-wrap gap-2">
                {AI_CAPABILITY_STATUSES.map((key) => (
                  <button
                    key={key}
                    type="button"
                    className={chip}
                    aria-pressed={ai.aiStatus.includes(key)}
                    onClick={() => actions.toggleAIStatus(key)}
                  >
                    {labels.statuses[key]}{" "}
                    <span className="opacity-75">
                      {aiDistribution.countByAIStatus[key]}
                    </span>
                  </button>
                ))}
              </div>
            </fieldset>
          </div>

          <fieldset className="border-t border-line pt-3">
            <legend className="font-mono text-[0.7rem] uppercase tracking-[0.08em] text-muted">
              {pt
                ? "Exigir implementação parcial ou verificada"
                : "Require partial or verified implementation"}
            </legend>
            <div className="mt-1 flex flex-wrap gap-x-6">
              <label className="flex min-h-10 cursor-pointer items-center gap-2 text-sm text-fg">
                <input
                  type="checkbox"
                  className="size-4 accent-signal"
                  checked={ai.hasRagOnly}
                  onChange={(e) => actions.setHasRagOnly(e.target.checked)}
                />
                {pt ? "RAG ativo" : "Active RAG"}
              </label>
              <label className="flex min-h-10 cursor-pointer items-center gap-2 text-sm text-fg">
                <input
                  type="checkbox"
                  className="size-4 accent-signal"
                  checked={ai.hasGuardrailsOnly}
                  onChange={(e) =>
                    actions.setHasGuardrailsOnly(e.target.checked)
                  }
                />
                {pt ? "Guardrails ativos" : "Active guardrails"}
              </label>
            </div>
          </fieldset>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
          <label className="flex min-h-10 cursor-pointer items-center gap-2 text-sm text-fg">
            <input
              className="size-4 accent-signal"
              type="checkbox"
              checked={filters.hasFullstackApiOnly}
              onChange={(e) => actions.setFullstackApiOnly(e.target.checked)}
            />
            {pt ? "Somente Fullstack com API" : "Fullstack with API only"}
          </label>
          <button type="button" className={actionLink} onClick={reset}>
            {pt ? "Limpar filtros" : "Reset filters"} ({activeFilterCount})
          </button>
        </div>
      </div>

      <div className="my-6 flex flex-wrap items-center justify-between gap-3 font-mono text-xs text-muted">
        <p role="status">
          {busy
            ? pt
              ? "Carregando projetos…"
              : "Loading projects…"
            : status === "empty"
              ? (pt
                  ? "Nenhum resultado. Filtros ativos"
                  : "No matches. Active filters") +
                " (" +
                activeFilterCount +
                ")"
              : status === "success"
                ? (pt ? "Projetos" : "Projects") +
                  " " +
                  summary.matchingProjects +
                  " / " +
                  summary.totalProjects
                : null}
        </p>
        {fallbackUsed && (
          <span role="status" className="text-fg">
            {pt
              ? "Exibindo a versão local do catálogo."
              : "Showing the local catalog."}
          </span>
        )}
        {status === "error" && (
          <p role="alert" className="text-glitch">
            {pt ? "Falha ao carregar" : "Loading failed"} ({error?.code})
          </p>
        )}
        {(fallbackUsed || status === "error") && (
          <button
            type="button"
            disabled={busy}
            className={actionLink}
            onClick={() => void actions.refresh(true)}
          >
            {pt ? "Tentar novamente" : "Retry"}
          </button>
        )}
      </div>

      {status === "empty" ? (
        <div className="rounded-md border border-line-strong bg-surface/90 p-8 text-center sm:p-10">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-glitch">
            {`0 / ${summary.totalProjects} // EMPTY RESULT`}
          </p>
          <p className="font-display mt-3 text-xl font-semibold text-fg">
            {copy.emptyTitle}
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted">
            {copy.emptyHint}
          </p>
          <button
            className="mt-6 inline-flex h-11 items-center gap-2 rounded-md bg-signal px-5 text-sm font-semibold text-signal-fg transition-all hover:bg-[#3CF5FF]"
            type="button"
            onClick={reset}
          >
            {pt ? "Ver todos os projetos" : "Show all projects"}
          </button>
        </div>
      ) : (
        <div aria-busy={busy} className="space-y-6">
          {projects.map((project, index) => {
            const profile = selectProjectAIProfile(state, project.slug);
            return (
              <ProjectCard
                key={project.slug}
                project={project}
                index={index}
                locale={locale}
                ai={
                  profile && (
                    <span
                      className="rounded border border-glitch/45 bg-glitch/10 px-2 py-0.5 text-[#FF8DC0]"
                      data-ai-status={profile.overallStatus}
                    >
                      {labels.name} · {labels.statuses[profile.overallStatus]}
                      {profile.activeLayers.length > 0 && (
                        <>
                          {" "}
                          · {profile.activeLayers.length}{" "}
                          {pt ? "pilares ativos" : "active pillars"}
                        </>
                      )}
                    </span>
                  )
                }
              />
            );
          })}
        </div>
      )}
    </section>
  );
}
