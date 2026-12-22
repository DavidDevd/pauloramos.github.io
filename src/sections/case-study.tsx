import { resolveProjectAIProfile } from "@/domain";
import { getProjectBySlug } from "@/data/projects";
import { PortfolioEvidence, AIProfile } from "./portfolio-evidence";
import { ArchitectureDiagram } from "@/components/diagram/architecture-diagram";
import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/ui/button";
import { RichText } from "@/components/ui/rich-text";
import {
  casePath,
  evidenceUrl,
  getCaseStudyNavigation,
} from "@/data/case-studies";
import { caseCopy } from "@/data/copy";
import { withBasePath } from "@/i18n/config";
import type { CaseStudy, Locale } from "@/types";

type CaseStudyPageProps = { caseStudy: CaseStudy; locale: Locale };

function SectionTitle({
  id,
  index,
  children,
}: {
  id: string;
  index?: string;
  children: string;
}) {
  return (
    <div>
      {index ? (
        <p className="mb-2 font-mono text-xs uppercase tracking-[0.14em] text-signal">
          {index}
        </p>
      ) : null}
      <h2
        id={id}
        className="font-display text-[clamp(1.5rem,2.8vw,2.125rem)] font-bold leading-tight text-fg"
      >
        {children}
      </h2>
    </div>
  );
}

function Bullets({ items }: { items: readonly string[] }) {
  return (
    <ul className="mt-6 max-w-prose space-y-3">
      {items.map((item) => (
        <li key={item} className="flex gap-3 text-muted">
          <span
            aria-hidden="true"
            className="mt-[0.65em] size-1.5 shrink-0 rounded-[1px] bg-signal"
          />
          <span>
            <RichText text={item} />
          </span>
        </li>
      ))}
    </ul>
  );
}

const sectionClass = "border-t border-line py-16 sm:py-20";

export function CaseStudyPage({ caseStudy, locale }: CaseStudyPageProps) {
  const project = getProjectBySlug(caseStudy.slug);
  const copy = caseCopy[locale];
  const { previous, next } = getCaseStudyNavigation(caseStudy.slug);
  const t = (text: Record<Locale, string>) => text[locale];
  const pt = locale === "pt-BR";

  const toc = [
    { id: "problem", label: copy.problem },
    { id: "architecture", label: copy.architecture },
    { id: "decisions", label: copy.decisions },
    { id: "tradeoffs", label: copy.tradeoffs },
    ...(project
      ? [{ id: "ai-profile", label: pt ? "IA & LLMOps" : "AI & LLMOps" }]
      : []),
    { id: "runbook", label: copy.failureModes },
    { id: "production", label: copy.productionNext },
    { id: "evidence", label: copy.evidence },
  ];

  return (
    <article aria-labelledby="case-title">
      <header className="relative pb-12 pt-10 sm:pt-14 lg:pt-16">
        <div
          aria-hidden="true"
          className="bg-grid-obsidian pointer-events-none absolute inset-x-0 top-0 -z-10 h-80 [mask-image:radial-gradient(ellipse_75%_65%_at_35%_20%,#000_35%,transparent_100%)]"
        />

        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          <span className="rounded border border-signal/45 bg-signal/10 px-2.5 py-1 uppercase tracking-[0.1em] text-signal">
            {t(caseStudy.category)}
          </span>
          {project ? (
            <span className="rounded border border-pulse/40 bg-pulse/10 px-2.5 py-1 uppercase tracking-[0.1em] text-pulse">
              {project.fullstack.hasApplicationCode
                ? "Fullstack + DevOps"
                : "DevOps & Cloud"}
            </span>
          ) : null}
          {project ? (
            <span className="rounded border border-line-strong bg-surface px-2.5 py-1 text-muted">
              {project.updatedAt}
            </span>
          ) : null}
        </div>

        <h1
          id="case-title"
          className="font-display mt-5 max-w-[22ch] text-balance text-[clamp(2.25rem,4.6vw,3.75rem)] font-bold leading-[1.04] text-fg"
        >
          {t(caseStudy.title)}
        </h1>

        <p className="mt-5 max-w-[60ch] text-lg leading-relaxed text-muted sm:text-xl">
          {t(caseStudy.tagline)}
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-4">
          {caseStudy.liveUrl ? (
            <Button asChild variant="primary">
              <a
                href={caseStudy.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Icon name="globe" />
                {pt ? "Visitar site em produção" : "Visit live website"}
                <Icon name="arrowUpRight" />
              </a>
            </Button>
          ) : null}
          {caseStudy.repository ? (
            <Button asChild variant={caseStudy.liveUrl ? "outline" : "primary"}>
              <a
                href={caseStudy.repository}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Icon name="github" />
                {copy.repository}
                <Icon name="arrowUpRight" />
              </a>
            </Button>
          ) : null}
          <ul
            aria-label={copy.stack}
            className="flex flex-wrap items-center gap-1.5"
          >
            {caseStudy.stack.map((item) => (
              <li
                key={item}
                className="rounded border border-line-strong bg-surface px-2.5 py-1 font-mono text-xs text-muted"
              >
                {item}
              </li>
            ))}
          </ul>
        </div>

        <nav
          aria-label={copy.onThisPage}
          className="mt-8 flex flex-wrap gap-2 border-t border-line pt-5"
        >
          {toc.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="rounded-md border border-line bg-surface/80 px-3 py-1.5 font-mono text-xs text-muted transition-colors hover:border-signal/60 hover:text-signal"
            >
              {item.label}
            </a>
          ))}
        </nav>
      </header>

      <section
        aria-labelledby="problem-title"
        className={`${sectionClass} grid gap-6 md:grid-cols-2`}
      >
        <div id="problem" className="gp-card rounded-md p-6 sm:p-7">
          <SectionTitle id="problem-title" index="01 // CONTEXT">
            {copy.problem}
          </SectionTitle>
          <p className="mt-5 text-base leading-relaxed text-muted sm:text-lg">
            <RichText text={t(caseStudy.problem)} />
          </p>
        </div>
        <div className="gp-card rounded-md p-6 sm:p-7">
          <p className="mb-2 font-mono text-xs uppercase tracking-[0.14em] text-pulse">
            {"02 // VERIFIED OUTCOME"}
          </p>
          <h2 className="font-display text-[clamp(1.5rem,2.8vw,2.125rem)] font-bold leading-tight text-fg">
            {copy.proves}
          </h2>
          <p className="mt-5 text-base leading-relaxed text-muted sm:text-lg">
            <RichText text={t(caseStudy.proves)} />
          </p>
        </div>
      </section>

      <section
        id="architecture"
        aria-labelledby="architecture-title"
        className={sectionClass}
      >
        <SectionTitle id="architecture-title" index="03 // TOPOLOGY">
          {copy.architecture}
        </SectionTitle>
        <div className="mt-8">
          <ArchitectureDiagram
            diagram={caseStudy.diagram}
            repository={caseStudy.repository}
            locale={locale}
            text={{
              hint: copy.architectureHint,
              openFile: copy.openFile,
              diagramLabel: copy.diagramLabel,
              componentList: copy.componentList,
            }}
          />
        </div>
        <div className="mt-12 rounded-md border border-line bg-surface/80 p-6 sm:p-7">
          <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-signal">
            {copy.highlights}
          </h3>
          <Bullets items={caseStudy.highlights.map(t)} />
        </div>
      </section>

      <section
        id="decisions"
        aria-labelledby="decisions-title"
        className={sectionClass}
      >
        <SectionTitle id="decisions-title" index="04 // ADR LOG">
          {copy.decisions}
        </SectionTitle>
        <div className="mt-8 space-y-5">
          {caseStudy.decisions.map((decision, index) => (
            <article
              key={t(decision.title)}
              className="gp-card rounded-md p-6 sm:p-7"
            >
              <p className="font-mono text-xs uppercase tracking-[0.12em] text-signal">
                ADR-{String(index + 1).padStart(2, "0")}
              </p>
              <h3 className="font-wide mt-2 text-xl font-semibold tracking-tight text-fg">
                {t(decision.title)}
              </h3>
              <dl className="mt-5 grid gap-x-10 gap-y-4 border-t border-line pt-5 sm:grid-cols-[12rem_minmax(0,1fr)]">
                {(
                  [
                    [copy.context, decision.context],
                    [copy.decision, decision.decision],
                    [copy.alternatives, decision.alternatives],
                    [copy.consequence, decision.consequence],
                  ] as const
                ).map(([label, value]) => (
                  <div key={label} className="contents">
                    <dt className="font-mono text-xs uppercase tracking-[0.08em] text-muted sm:pt-1">
                      {label}
                    </dt>
                    <dd className="max-w-prose text-fg/95">
                      <RichText text={t(value)} />
                    </dd>
                  </div>
                ))}
              </dl>
            </article>
          ))}
        </div>
      </section>

      {project ? (
        <PortfolioEvidence
          project={project}
          locale={locale}
          ai={
            <AIProfile
              profile={resolveProjectAIProfile(project)}
              caseStudy={caseStudy}
              locale={locale}
            />
          }
        />
      ) : (
        <section
          id="tradeoffs"
          aria-labelledby="tradeoffs-title"
          className={sectionClass}
        >
          <SectionTitle id="tradeoffs-title">{copy.tradeoffs}</SectionTitle>
          <Bullets items={caseStudy.tradeoffs.map(t)} />
        </section>
      )}

      <section
        id="runbook"
        aria-labelledby="runbook-title"
        className={sectionClass}
      >
        <SectionTitle id="runbook-title" index="06 // INCIDENT RUNBOOK">
          {copy.failureModes}
        </SectionTitle>
        <div className="mt-8 space-y-5">
          {caseStudy.failureModes.map((mode, index) => (
            <article
              key={t(mode.symptom)}
              className="gp-card overflow-hidden rounded-md"
            >
              <h3 className="flex flex-wrap items-center gap-3 border-b border-line bg-raised/60 px-5 py-4 font-semibold text-fg">
                <span className="rounded border border-glitch/45 bg-glitch/10 px-2 py-0.5 font-mono text-xs text-glitch">
                  FM-{String(index + 1).padStart(2, "0")}
                </span>
                <span className="sr-only">{copy.symptom}: </span>
                <span>
                  <RichText text={t(mode.symptom)} />
                </span>
              </h3>
              <dl className="grid gap-x-10 gap-y-4 p-5 sm:grid-cols-[12rem_minmax(0,1fr)] sm:p-6">
                {(
                  [
                    [copy.cause, mode.cause],
                    [copy.diagnose, mode.diagnose],
                    [copy.fix, mode.fix],
                  ] as const
                ).map(([label, value]) => (
                  <div key={label} className="contents">
                    <dt className="font-mono text-xs uppercase tracking-[0.08em] text-muted sm:pt-1">
                      {label}
                    </dt>
                    <dd className="max-w-prose text-fg/95">
                      <RichText text={t(value)} />
                    </dd>
                  </div>
                ))}
              </dl>
            </article>
          ))}
        </div>
      </section>

      <section
        id="production"
        aria-labelledby="production-title"
        className={sectionClass}
      >
        <SectionTitle id="production-title" index="07 // PRODUCTION ROADMAP">
          {copy.productionNext}
        </SectionTitle>
        <Bullets items={caseStudy.productionNext.map(t)} />
      </section>

      <section
        id="evidence"
        aria-labelledby="evidence-title"
        className={sectionClass}
      >
        <SectionTitle id="evidence-title" index="08 // VERIFIED FILES">
          {copy.evidence}
        </SectionTitle>
        <ul className="mt-8 divide-y divide-line overflow-hidden rounded-md border border-line bg-surface/85">
          {caseStudy.evidence.map((link) => {
            const href = link.path.startsWith("https://")
              ? link.path
              : evidenceUrl(caseStudy, link.path);
            return (
              <li key={link.path}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col gap-1 px-5 py-4 transition-colors hover:bg-raised/70 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
                >
                  <span className="font-medium text-fg group-hover:text-signal">
                    {t(link.label)}
                  </span>
                  <span className="flex min-w-0 items-center gap-2 text-sm text-muted group-hover:text-signal">
                    <code className="truncate">{link.path}</code>
                    <Icon name="external" className="size-3.5 shrink-0" />
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </section>

      <nav
        aria-label={`${copy.previous} / ${copy.next}`}
        className="grid gap-4 border-t border-line py-12 sm:grid-cols-2"
      >
        {previous ? (
          <a
            href={withBasePath(casePath(previous.slug, locale))}
            className="gp-card group rounded-md p-5"
          >
            <span className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.1em] text-muted">
              <Icon name="arrowLeft" className="size-4 text-signal" />
              {copy.previous}
            </span>
            <span className="font-wide mt-2 block text-lg font-semibold text-fg group-hover:text-signal">
              {t(previous.title)}
            </span>
          </a>
        ) : (
          <span aria-hidden="true" />
        )}
        {next ? (
          <a
            href={withBasePath(casePath(next.slug, locale))}
            className="gp-card group rounded-md p-5 text-right"
          >
            <span className="flex items-center justify-end gap-2 font-mono text-xs uppercase tracking-[0.1em] text-muted">
              {copy.next}
              <Icon name="arrowRight" className="size-4 text-signal" />
            </span>
            <span className="font-wide mt-2 block text-lg font-semibold text-fg group-hover:text-signal">
              {t(next.title)}
            </span>
          </a>
        ) : null}
      </nav>
    </article>
  );
}
