import { SectionIntro } from "@/components/home/section-intro";
import { Tenure } from "@/components/home/tenure";
import { homeCopy } from "@/data/copy";
import { education, experience } from "@/data/profile";
import type { BuildInfo } from "@/lib/build-info";
import { formatYearMonth, monthsSince } from "@/lib/tenure";
import type { Locale } from "@/types";

type JourneyProps = { locale: Locale; build: BuildInfo };

export function Journey({ locale, build }: JourneyProps) {
  const copy = homeCopy[locale].journey;
  const builtAt = new Date(build.builtAt);

  return (
    <section
      id="journey"
      aria-labelledby="journey-title"
      className="border-t border-line py-20 sm:py-24"
    >
      <SectionIntro
        id="journey-title"
        eyebrow={copy.eyebrow}
        title={copy.title}
        description={copy.description}
      />

      <div className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <div className="gp-card rounded-md p-6 sm:p-7">
          <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-signal">
            {copy.experienceTitle}
          </h3>
          {experience.map((job) => (
            <article key={job.company} className="mt-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-display text-2xl font-bold text-fg">
                  {job.company}
                </p>
                <p className="font-mono text-xs text-pulse">
                  {copy.since} {formatYearMonth(job.start)} (
                  <Tenure
                    start={job.start}
                    locale={locale}
                    initialMonths={monthsSince(job.start, builtAt)}
                  />
                  )
                </p>
              </div>
              <p className="mt-1 text-base font-medium text-fg/90">
                {job.role[locale]} · {job.segment[locale]}
              </p>
              <p className="mt-4 max-w-prose text-sm leading-relaxed text-muted sm:text-base">
                {job.summary[locale]}
              </p>
              <ul className="mt-5 space-y-2.5 text-sm text-muted">
                {job.responsibilities.map((item) => (
                  <li key={item[locale]} className="flex gap-3">
                    <span
                      aria-hidden="true"
                      className="mt-[0.6em] size-1.5 shrink-0 rounded-[1px] bg-signal"
                    />
                    <span>{item[locale]}</span>
                  </li>
                ))}
              </ul>
              <ul className="mt-6 flex flex-wrap gap-1.5 border-t border-line pt-4">
                {job.skills.map((skill) => (
                  <li
                    key={skill}
                    className="rounded border border-line-strong bg-bg px-2.5 py-0.5 font-mono text-xs text-muted"
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <div className="gp-card rounded-md p-6 sm:p-7">
          <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-pulse">
            {copy.educationTitle}
          </h3>
          <ul className="mt-5 divide-y divide-line">
            {education.map((item) => (
              <li key={item.institution} className="py-5 first:pt-0 last:pb-0">
                <p className="font-wide text-lg font-semibold text-fg">
                  {item.title[locale]}
                </p>
                <p className="mt-1 text-sm text-muted">
                  {item.institution} · {item.kind[locale]}
                </p>
                <p className="mt-2 inline-block rounded border border-line-strong bg-bg px-2.5 py-0.5 font-mono text-xs text-fg">
                  {item.status[locale]}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <p className="mt-8 max-w-3xl rounded-md border border-l-2 border-signal/35 border-l-signal bg-surface/80 px-5 py-4 text-sm leading-relaxed text-muted">
        {copy.transparency}
      </p>
    </section>
  );
}
