import { AI_LAYERS, type AICapabilityProfile, type AILayer } from "@/domain";
import { evidenceUrl } from "@/data/case-studies";
import type { CaseStudy } from "@/types";
import { aiLabels } from "./ai-labels";
import type { ReactNode } from "react";
import type { Project } from "@/domain/types";
import type { Locale } from "@/types";

type Row = { label: string; values: readonly string[] };

function Rows({ rows, empty }: { rows: readonly Row[]; empty: string }) {
  const visible = rows.filter((row) => row.values.length > 0);
  return visible.length ? (
    <dl className="grid gap-4">
      {visible.map((row) => (
        <div key={row.label}>
          <dt className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-fg">
            {row.label}
          </dt>
          <dd className="mt-1 text-sm leading-relaxed text-muted">
            {row.values.join(", ")}
          </dd>
        </div>
      ))}
    </dl>
  ) : (
    <p>{empty}</p>
  );
}

function Panel({
  title,
  tag,
  children,
}: {
  title: string;
  tag?: string;
  children: ReactNode;
}) {
  return (
    <section className="gp-card min-w-0 rounded-md p-5 [overflow-wrap:anywhere] sm:p-6">
      <div className="mb-5 flex items-center justify-between gap-3 border-b border-line pb-3">
        <h3 className="font-display text-lg font-bold text-fg">{title}</h3>
        {tag ? (
          <span className="font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-signal">
            {tag}
          </span>
        ) : null}
      </div>
      <div className="space-y-4 text-muted">{children}</div>
    </section>
  );
}

export function PortfolioEvidence({
  project,
  locale,
  ai,
}: {
  project: Project;
  locale: Locale;
  ai?: ReactNode;
}) {
  const pt = locale === "pt-BR";
  const empty = pt ? "Não informado" : "Not provided";
  const f = project.fullstack;
  const d = project.devops;
  const proof = project.deploymentProof;

  return (
    <section
      className="border-t border-line py-16 sm:py-20"
      aria-labelledby="catalog-details"
    >
      <p className="mb-2 font-mono text-xs uppercase tracking-[0.14em] text-signal">
        {"05 // SYSTEM EVIDENCE"}
      </p>
      <h2
        id="catalog-details"
        className="font-display mb-8 text-[clamp(1.5rem,2.8vw,2.125rem)] font-bold text-fg"
      >
        {pt ? "Detalhes técnicos" : "Technical details"}
      </h2>

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Fullstack" tag="APP">
          <p className="text-sm text-fg/95">{f.architecturePattern[locale]}</p>
          <p className="font-mono text-xs text-pulse">
            {pt ? "Código de aplicação" : "Application code"}:{" "}
            {f.hasApplicationCode ? (pt ? "Sim" : "Yes") : pt ? "Não" : "No"}
          </p>
          <Rows
            empty={empty}
            rows={[
              { label: pt ? "Linguagens" : "Languages", values: f.languages },
              { label: "Frameworks", values: f.frameworks },
              { label: "APIs", values: f.apis },
              {
                label: pt ? "Bancos de dados" : "Databases",
                values: f.databases,
              },
              { label: pt ? "Autenticação" : "Authentication", values: f.auth },
              { label: pt ? "Estado" : "State", values: f.stateManagement },
              {
                label: pt ? "Testes automatizados" : "Automated tests",
                values: f.automatedTests,
              },
            ]}
          />
        </Panel>

        <Panel title="DevOps & Cloud" tag="OPS">
          <p className="font-mono text-xs text-signal">
            {pt ? "Maturidade" : "Maturity"}: {d.maturity}
          </p>
          <Rows
            empty={empty}
            rows={[
              { label: "CI/CD", values: d.ciCd },
              { label: "IaC", values: d.iac },
              {
                label: pt
                  ? "Contêineres e orquestração"
                  : "Containers and orchestration",
                values: d.containersAndOrchestration,
              },
              {
                label: pt ? "Identidade" : "Identity",
                values: d.authAndIdentity,
              },
              {
                label: pt ? "Observabilidade" : "Observability",
                values: d.observability,
              },
              {
                label: pt
                  ? "Segurança e cadeia de suprimentos"
                  : "Security and supply chain",
                values: d.securityAndSupplyChain,
              },
              { label: pt ? "Rede" : "Networking", values: d.networking },
            ]}
          />
        </Panel>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Panel title={pt ? "Prova de deploy" : "Deployment proof"} tag="CI">
          <p className="font-mono text-xs text-pulse">
            {pt ? "Ambiente" : "Environment"}: {proof.environment}
          </p>
          <p className="text-sm">{proof.verificationMethod[locale]}</p>
          {proof.ciWorkflowPath && (
            <p className="text-sm">
              CI:{" "}
              <code className="rounded bg-raised px-1.5 py-0.5 text-fg">
                {proof.ciWorkflowPath}
              </code>
            </p>
          )}
          {proof.iacPath && (
            <p className="text-sm">
              IaC:{" "}
              <code className="rounded bg-raised px-1.5 py-0.5 text-fg">
                {proof.iacPath}
              </code>
            </p>
          )}
          <Rows
            empty={empty}
            rows={[
              {
                label: "Container hardening",
                values: proof.containerHardening,
              },
              {
                label: pt ? "Cadeia de suprimentos" : "Supply chain",
                values: proof.supplyChainControls,
              },
            ]}
          />
          {proof.reproducibleCommand && (
            <p className="rounded border border-line bg-bg px-3 py-2 text-xs text-fg">
              <code>{proof.reproducibleCommand}</code>
            </p>
          )}
          {proof.evidenceUrl && (
            <a
              className="inline-block font-mono text-xs text-signal underline decoration-signal/40 underline-offset-4 hover:decoration-signal"
              href={proof.evidenceUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              {pt ? "Ver evidência" : "View evidence"}
            </a>
          )}
        </Panel>

        <Panel
          title={pt ? "Métricas verificadas" : "Verified metrics"}
          tag="DATA"
        >
          {project.metrics.items.length ? (
            <ul className="divide-y divide-line">
              {project.metrics.items.map((item) => (
                <li className="py-3.5 text-sm first:pt-0" key={item.key}>
                  <strong className="block font-medium text-fg">
                    {item.label[locale]}
                  </strong>
                  <span className="mt-1 block font-mono text-2xl font-semibold text-signal">
                    {typeof item.value === "boolean"
                      ? item.value
                        ? pt
                          ? "Sim"
                          : "Yes"
                        : pt
                          ? "Não"
                          : "No"
                      : String(item.value)}
                    {item.unit}
                  </span>
                  <p className="mt-1 text-xs text-muted">
                    {pt ? "Fonte" : "Source"}: {item.source}
                  </p>
                  {item.evidencePath && (
                    <code className="mt-1 inline-block rounded bg-raised px-1.5 py-0.5 text-xs text-fg">
                      {item.evidencePath}
                    </code>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p>{pt ? "Sem métricas verificadas" : "No verified metrics"}</p>
          )}
        </Panel>
      </div>

      <div id="tradeoffs" className="mt-5">
        <Panel
          title={pt ? "Compromissos de arquitetura" : "Architecture tradeoffs"}
          tag="LIMITS"
        >
          {project.tradeoffs.length ? (
            <ul className="divide-y divide-line">
              {project.tradeoffs.map((t) => (
                <li
                  key={t.id}
                  className="space-y-2 py-5 text-sm first:pt-0 last:pb-0 sm:text-base"
                >
                  <h4 className="font-semibold text-fg">{t.title[locale]}</h4>
                  <p className="font-mono text-xs text-signal">
                    {pt ? "Camada" : "Layer"}: {t.layer} |{" "}
                    {pt ? "Severidade" : "Severity"}: {t.severity}
                  </p>
                  <p className="text-sm font-medium text-fg">
                    {pt ? "Lacuna conhecida" : "Known gap"}:{" "}
                    {t.knownGap ? (pt ? "Sim" : "Yes") : pt ? "Não" : "No"}
                  </p>
                  <p className="text-sm text-muted">
                    {pt ? "Impacto" : "Impact"}: {t.impact[locale]}
                  </p>
                  <p className="text-sm text-muted">
                    {pt ? "Mitigação" : "Mitigation"}: {t.mitigation[locale]}
                  </p>
                  {t.evidencePath && (
                    <code className="inline-block rounded bg-raised px-1.5 py-0.5 text-xs text-fg">
                      {t.evidencePath}
                    </code>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p>{empty}</p>
          )}
        </Panel>
      </div>

      {ai && (
        <div className="mt-5" id="ai-profile">
          <Panel title={pt ? "IA e LLMOps" : "AI and LLMOps"} tag="AI">
            {ai}
          </Panel>
        </div>
      )}
    </section>
  );
}

export function AIProfile({
  profile,
  locale,
  caseStudy,
}: {
  profile: AICapabilityProfile;
  locale: Locale;
  caseStudy: CaseStudy;
}) {
  const pt = locale === "pt-BR";
  const { layers, statuses } = aiLabels(locale);
  const { agents, rag, evaluations, guardrails, llmops, overallStatus } =
    profile;
  const controls: Record<AILayer, readonly string[]> = {
    agents: [
      ...agents.orchestrationPatterns,
      ...agents.toolsAndMcp,
      ...agents.memoryStrategy,
      ...agents.humanInTheLoop,
      ...agents.failureAndRetryControls,
    ],
    rag: [
      ...rag.chunkingStrategy,
      ...rag.retrievalStrategy,
      ...rag.sources,
      ...rag.embeddingsAndIndexes,
      ...rag.citations,
      ...rag.freshnessPolicy,
    ],
    evaluations: [
      ...evaluations.suitesAndDatasets,
      ...evaluations.ciRegressionGates,
    ],
    guardrails: [
      ...guardrails.inputOutputValidation,
      ...guardrails.piiAndSecretsControls,
      ...guardrails.promptInjectionDefenses,
      ...guardrails.costAndTokenLimits,
      ...guardrails.deterministicFallback,
    ],
    llmops: [
      ...llmops.tracingAndObservability,
      ...llmops.promptAndModelVersioning,
      ...llmops.rollbackStrategy,
    ],
  };

  function evidence(path?: string) {
    return (
      path && (
        <a
          href={evidenceUrl(caseStudy, path)}
          className="mt-2 inline-block min-h-6 font-mono text-xs text-signal underline decoration-signal/40 underline-offset-4 hover:decoration-signal"
        >
          <code>{path}</code>
        </a>
      )
    );
  }

  return (
    <>
      <p
        className="inline-flex rounded border border-glitch/45 bg-glitch/10 px-2.5 py-1 font-mono text-xs text-glitch"
        data-ai-status={overallStatus}
      >
        {pt ? "Status da IA" : "AI status"} · {statuses[overallStatus]}
      </p>
      {overallStatus === "planned" && (
        <p className="rounded-md border border-l-2 border-signal/35 border-l-signal bg-bg/80 px-4 py-3 text-sm font-medium text-fg">
          {pt
            ? "A IA está em fase de planejamento. Os arquivos vinculados documentam a plataforma atual. Não há IA verificada em produção."
            : "AI is planned. Linked files document the current platform. Production AI has not been verified."}
        </p>
      )}
      <p className="max-w-prose text-sm leading-relaxed">
        {profile.summary[locale]}
      </p>
      <dl className="divide-y divide-line">
        {AI_LAYERS.map((layer) => {
          const pillar = profile[layer];
          return (
            <div
              key={layer}
              className="grid gap-1.5 py-3.5 sm:grid-cols-[10rem_minmax(0,1fr)]"
            >
              <dt className="font-mono text-xs uppercase tracking-[0.08em] text-fg">
                {layers[layer]}
              </dt>
              <dd>
                <span className="font-mono text-xs text-pulse">
                  {statuses[pillar.status]}
                </span>
                {controls[layer].length > 0 && (
                  <details className="mt-1.5 text-sm">
                    <summary className="cursor-pointer py-1.5 text-fg hover:text-signal">
                      {pt
                        ? "Controles e arquitetura"
                        : "Controls and architecture"}
                    </summary>
                    <ul lang="en" className="list-disc space-y-2 pl-5 pt-2">
                      {controls[layer].map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </details>
                )}
                {evidence(pillar.evidencePath)}
              </dd>
            </div>
          );
        })}
      </dl>
      {evaluations.verifiedMetrics.length > 0 && (
        <div className="border-t border-line pt-4">
          <h4 className="font-mono text-xs font-semibold uppercase tracking-[0.1em] text-fg">
            {pt ? "Métricas de avaliação" : "Evaluation metrics"}
          </h4>
          <ul className="mt-2 divide-y divide-line">
            {evaluations.verifiedMetrics.map((metric) => (
              <li key={metric.key} className="py-3 text-sm">
                <p className="text-fg">
                  {metric.label[locale]} ·{" "}
                  {metric.status === "not_applicable"
                    ? pt
                      ? "Não aplicável"
                      : "Not applicable"
                    : statuses[metric.status]}
                </p>
                {metric.status === "verified" &&
                  metric.value !== undefined &&
                  metric.source && (
                    <p>
                      <strong className="font-mono text-signal">
                        {String(metric.value)}
                        {metric.unit}
                      </strong>{" "}
                      · {pt ? "Fonte" : "Source"} {metric.source}
                    </p>
                  )}
                {evidence(metric.evidencePath)}
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
