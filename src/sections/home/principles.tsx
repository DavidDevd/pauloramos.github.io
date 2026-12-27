import { casePath, getCaseStudyBySlug } from "@/data/case-studies";
import { homeCopy } from "@/data/copy";
import { withBasePath } from "@/i18n/config";
import type { Locale } from "@/types";

export function Principles({ locale }: { locale: Locale }) {
  const copy = homeCopy[locale].principles;

  return (
    <section
      id="principles"
      aria-labelledby="principles-title"
      className="st-principles"
    >
      <div className="st-wrap">
        <h2 id="principles-title" className="st-title">
          {copy.title}
        </h2>
        <ul>
          {copy.items.map((item) => {
            const target = getCaseStudyBySlug(item.proof);
            return (
              <li key={item.title}>
                <h3>{item.title}</h3>
                <div>
                  <p>{item.text}</p>
                  {target ? (
                    <p className="st-principle-proof">
                      {copy.proofLabel}{" "}
                      <a href={withBasePath(casePath(target.slug, locale))}>
                        {target.title[locale]}
                      </a>
                    </p>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
