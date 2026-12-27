import { Tilt } from "@/components/home/tilt";
import { Icon } from "@/components/icons/icon";
import { casePath, getCaseStudyBySlug } from "@/data/case-studies";
import { homeCopy } from "@/data/copy";
import { withBasePath } from "@/i18n/config";
import type { Locale } from "@/types";

/** Three dossiers on the studio desk; the core one is the largest. */
export function Pillars({ locale }: { locale: Locale }) {
  const copy = homeCopy[locale].pillars;

  return (
    <section
      id="pillars"
      aria-labelledby="pillars-title"
      className="st-pillars"
    >
      <div className="st-wrap">
        <header>
          <h2 id="pillars-title" className="st-title">
            {locale === "pt-BR" ? "Especialidades" : "Specialties"}
          </h2>
          <p className="st-lead">{copy.description}</p>
        </header>

        <div className="st-dossiers">
          {copy.items.map((item) => {
            const target = getCaseStudyBySlug(item.proof);
            return (
              <Tilt key={item.code} className="st-dossier" max={5}>
                <article>
                  <p className="st-dossier-tab">{item.badge}</p>
                  <div className="st-dossier-page">
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                    <ul className="st-dossier-points">
                      {item.highlights.map((highlight) => (
                        <li key={highlight}>{highlight}</li>
                      ))}
                    </ul>
                    <p className="st-dossier-stack">{item.stack.join(" · ")}</p>
                    {target ? (
                      <p className="st-dossier-proof">
                        <span>{copy.proofLabel}</span>
                        <a
                          href={`${withBasePath(casePath(target.slug, locale))}${item.proofAnchor ?? ""}`}
                        >
                          {target.title[locale]}
                          <Icon name="arrowUpRight" className="size-4" />
                        </a>
                      </p>
                    ) : null}
                  </div>
                </article>
              </Tilt>
            );
          })}
        </div>
      </div>
    </section>
  );
}
