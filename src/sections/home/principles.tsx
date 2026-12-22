import { SectionIntro } from "@/components/home/section-intro";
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
      className="border-t border-line py-20 sm:py-24"
    >
      <SectionIntro
        id="principles-title"
        eyebrow={copy.eyebrow}
        title={copy.title}
        description={copy.description}
      />
      <ul className="mt-12 grid gap-5 md:grid-cols-2">
        {copy.items.map((item, index) => {
          const target = getCaseStudyBySlug(item.proof);
          return (
            <li key={item.title} className="gp-card rounded-md p-6">
              <p className="font-mono text-xs uppercase tracking-[0.12em] text-signal">
                P{String(index + 1).padStart(2, "0")}
              </p>
              <h3 className="font-wide mt-2 text-xl font-semibold tracking-tight text-fg">
                {item.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
                {item.text}
              </p>
              {target ? (
                <p className="mt-5 border-t border-line pt-4 text-sm">
                  <span className="font-mono text-xs text-muted">
                    {copy.proofLabel}{" "}
                  </span>
                  <a
                    href={withBasePath(casePath(target.slug, locale))}
                    className="rounded-sm font-medium text-fg underline decoration-line-strong underline-offset-4 hover:text-signal hover:decoration-signal"
                  >
                    {target.title[locale]}
                  </a>
                </p>
              ) : null}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
