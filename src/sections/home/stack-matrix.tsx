import { SectionIntro } from "@/components/home/section-intro";
import { Icon } from "@/components/icons/icon";
import { homeCopy } from "@/data/copy";
import { projectsCatalog } from "@/data/projects";
import {
  buildCapabilityMatrix,
  STACK_LAYERS,
  AI_LAYERS,
  computeAIDistributionSummary,
  groupProjectsByAILayer,
  resolveProjectAIProfile,
} from "@/domain";
import { withBasePath } from "@/i18n/config";
import type { Locale } from "@/types";

import { aiLabels } from "../ai-labels";

type Column = {
  readonly key: string;
  readonly label: string;
  readonly href?: string;
};

export function StackMatrix({ locale }: { locale: Locale }) {
  const copy = homeCopy[locale].stack;
  const ai = computeAIDistributionSummary(projectsCatalog);
  const byLayer = groupProjectsByAILayer(projectsCatalog);
  const labelsAI = aiLabels(locale);
  const pt = locale === "pt-BR";
  const matrix = buildCapabilityMatrix(projectsCatalog);
  const labels = {
    frontend: "Frontend",
    backend: "Backend",
    infra: "Infra",
    ci_cd: "CI/CD",
    observability: locale === "pt-BR" ? "Observabilidade" : "Observability",
    security: locale === "pt-BR" ? "Segurança" : "Security",
  };
  const groups = STACK_LAYERS.map((layer) => ({
    name: labels[layer],
    items: matrix
      .filter((row) => row.layer === layer)
      .map((row) => ({ name: row.technology, proof: row.projectSlugs })),
  }));
  groups.push({
    name: copy.experienceColumn,
    items: copy.groups.flatMap((group) =>
      group.items
        .filter((tool) => tool.proof.includes("experience"))
        .map((tool) => ({ name: tool.name, proof: ["experience"] })),
    ),
  });
  const columns: Column[] = [
    ...projectsCatalog.map((item) => ({
      key: item.slug,
      label: item.shortTitle,
      href: withBasePath(item.caseStudyRef.paths[locale]),
    })),
    { key: "experience", label: copy.experienceColumn },
  ];

  return (
    <section
      id="stack"
      aria-labelledby="stack-title"
      className="border-t border-line py-20 sm:py-24"
    >
      <SectionIntro
        id="stack-title"
        eyebrow={copy.eyebrow}
        title={copy.title}
        description={copy.description}
      />

      <section
        className="gp-card mt-10 rounded-md p-6"
        aria-labelledby="ai-stack"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-line pb-4">
          <h3
            id="ai-stack"
            className="font-display inline-flex items-center gap-2 text-lg font-bold text-fg"
          >
            <Icon name="sparkles" className="size-4 text-glitch" />
            {labelsAI.name} / LLMOps
          </h3>
          <p className="font-mono text-xs text-muted">
            {pt
              ? "Projetos com IA verificada ou parcial"
              : "Projects with verified or partial AI"}{" "}
            · <span className="text-fg">{ai.projectsWithAICount}</span>
            <span className="mx-2 text-line-strong" aria-hidden="true">
              /
            </span>
            {pt ? "Com IA planejada" : "With planned AI"} ·{" "}
            <span className="text-[#FF8DC0]">{ai.plannedAICount}</span>
          </p>
        </div>

        <dl className="mt-4 divide-y divide-line text-sm">
          {AI_LAYERS.map((layer) => (
            <div
              key={layer}
              className="grid gap-1.5 py-3 sm:grid-cols-[10rem_1fr]"
            >
              <dt className="font-mono text-xs uppercase tracking-[0.08em] text-fg">
                {labelsAI.layers[layer]}
              </dt>
              <dd className="flex flex-wrap gap-x-4 gap-y-2 text-muted">
                {byLayer[layer].length
                  ? byLayer[layer].map((project) => (
                      <a
                        key={project.slug}
                        className="inline-flex min-h-6 items-center gap-1.5 rounded border border-line-strong bg-bg px-2.5 py-0.5 font-mono text-xs text-signal transition-colors hover:border-signal"
                        href={
                          withBasePath(project.caseStudyRef.paths[locale]) +
                          "#ai-profile"
                        }
                      >
                        {project.shortTitle} ·{" "}
                        {
                          labelsAI.statuses[
                            resolveProjectAIProfile(project)[layer].status
                          ]
                        }
                      </a>
                    ))
                  : pt
                    ? "Sem projetos"
                    : "No projects"}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <div
        role="region"
        aria-label={copy.caption}
        tabIndex={0}
        className="mt-8 overflow-x-auto rounded-md border border-line-strong bg-surface/90 p-5 sm:p-6"
      >
        <table className="w-full min-w-[26rem] border-collapse text-[0.9375rem]">
          <caption className="sr-only">{copy.caption}</caption>
          <thead>
            <tr className="border-b border-line-strong">
              <th
                scope="col"
                className="pb-3.5 pr-4 text-left align-bottom font-mono text-xs font-medium uppercase tracking-[0.1em] text-muted"
              >
                {copy.toolColumn}
              </th>
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  className="px-2 pb-3.5 align-bottom font-mono text-xs font-medium sm:px-3"
                >
                  <span className="mx-auto block w-fit [writing-mode:vertical-rl] sm:[writing-mode:horizontal-tb]">
                    {column.href ? (
                      <a
                        href={column.href}
                        className="rounded-sm text-fg underline decoration-line-strong underline-offset-4 hover:text-signal hover:decoration-signal"
                      >
                        {column.label}
                      </a>
                    ) : (
                      <span className="text-muted">{column.label}</span>
                    )}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          {groups
            .filter((group) => group.items.length)
            .map((group) => (
              <tbody key={group.name}>
                <tr>
                  <th
                    scope="rowgroup"
                    colSpan={columns.length + 1}
                    className="pb-2 pt-7 text-left font-mono text-xs font-semibold uppercase tracking-[0.14em] text-pulse"
                  >
                    {group.name}
                  </th>
                </tr>
                {group.items.map((tool) => (
                  <tr
                    key={tool.name}
                    className="border-t border-line transition-colors hover:bg-raised/40"
                  >
                    <th
                      scope="row"
                      className="sticky left-0 bg-surface py-2.5 pr-4 text-left text-sm font-medium text-fg"
                    >
                      {tool.name}
                    </th>
                    {columns.map((column) => {
                      const used = tool.proof.some(
                        (proof) => proof === column.key,
                      );
                      return (
                        <td
                          key={column.key}
                          className="px-2 py-2.5 text-center"
                        >
                          {used ? (
                            <span
                              role="img"
                              aria-label={`${tool.name}, ${copy.used} ${column.label}`}
                              className="inline-block size-2.5 rounded-[2px] bg-signal align-middle shadow-[0_0_10px_rgb(var(--signal)/0.55)]"
                            />
                          ) : (
                            <span
                              aria-hidden="true"
                              className="inline-block size-1 rounded-full bg-line-strong align-middle"
                            />
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            ))}
        </table>
      </div>
    </section>
  );
}
