import { DeployRecord } from "@/components/home/deploy-record";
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
      className="st-journey"
    >
      <div className="st-wrap">
        <header>
          <h2 id="journey-title" className="st-title">
            {locale === "pt-BR" ? "Trajetória" : "Journey"}
          </h2>
          <p className="st-lead">{copy.description}</p>
        </header>

        <div className="st-journey-grid">
          <div>
            {experience.map((job) => (
              <article key={job.company} className="st-job">
                <h3>{job.company}</h3>
                <p className="st-job-role">
                  {job.role[locale]} · {job.segment[locale]}
                </p>
                <p className="st-job-time">
                  {copy.since} {formatYearMonth(job.start)} (
                  <Tenure
                    start={job.start}
                    locale={locale}
                    initialMonths={monthsSince(job.start, builtAt)}
                  />
                  )
                </p>
                <ul>
                  {job.responsibilities.map((item) => (
                    <li key={item[locale]}>{item[locale]}</li>
                  ))}
                </ul>
              </article>
            ))}

            <h3 className="st-journey-sub">{copy.educationTitle}</h3>
            <ul className="st-education">
              {education.map((item) => (
                <li key={item.institution}>
                  <strong>{item.title[locale]}</strong>
                  <span>
                    {item.institution} · {item.kind[locale]}
                  </span>
                  <span>{item.status[locale]}</span>
                </li>
              ))}
            </ul>
          </div>

          <aside className="st-journey-side">
            <DeployRecord
              build={build}
              copy={homeCopy[locale].hero.record}
              locale={locale}
            />
            <p>{copy.transparency}</p>
          </aside>
        </div>
      </div>
    </section>
  );
}
