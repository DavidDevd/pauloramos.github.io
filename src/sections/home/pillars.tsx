import { SectionIntro } from "@/components/home/section-intro";
import { Icon } from "@/components/icons/icon";
import type { IconName } from "@/components/icons/icon-registry";
import { casePath, getCaseStudyBySlug } from "@/data/case-studies";
import { homeCopy, type PillarAccent } from "@/data/copy";
import { withBasePath } from "@/i18n/config";
import { cn } from "@/lib/utils";
import type { Locale } from "@/types";

const accentMap: Record<
  PillarAccent,
  {
    icon: IconName;
    topBar: string;
    badge: string;
    iconBox: string;
    bullet: string;
  }
> = {
  signal: {
    icon: "code",
    topBar: "from-signal via-signal/40 to-transparent",
    badge: "border-signal/45 bg-signal/10 text-signal",
    iconBox: "border-signal/40 bg-signal/10 text-signal",
    bullet: "bg-signal",
  },
  pulse: {
    icon: "cloud",
    topBar: "from-pulse via-pulse/40 to-transparent",
    badge: "border-pulse/40 bg-pulse/10 text-pulse",
    iconBox: "border-pulse/35 bg-pulse/10 text-pulse",
    bullet: "bg-pulse",
  },
  glitch: {
    icon: "sparkles",
    topBar: "from-glitch via-glitch/40 to-transparent",
    badge: "border-glitch/45 bg-glitch/10 text-[#FF8DC0]",
    iconBox: "border-glitch/40 bg-glitch/10 text-[#FF8DC0]",
    bullet: "bg-glitch",
  },
};

export function Pillars({ locale }: { locale: Locale }) {
  const copy = homeCopy[locale].pillars;

  return (
    <section
      id="pillars"
      aria-labelledby="pillars-title"
      className="border-t border-line py-20 sm:py-24"
    >
      <SectionIntro
        id="pillars-title"
        eyebrow={copy.eyebrow}
        title={copy.title}
        description={copy.description}
      />

      <div className="mt-12 grid gap-6 lg:grid-cols-3">
        {copy.items.map((item) => {
          const style = accentMap[item.accent];
          const target = getCaseStudyBySlug(item.proof);
          const href = target
            ? `${withBasePath(casePath(target.slug, locale))}${item.proofAnchor ?? ""}`
            : null;

          return (
            <article
              key={item.title}
              className="gp-card relative flex flex-col overflow-hidden rounded-md p-6"
            >
              <div
                aria-hidden="true"
                className={cn(
                  "absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r",
                  style.topBar,
                )}
              />

              <div className="flex items-center justify-between gap-3">
                <span
                  className={cn(
                    "inline-flex size-10 items-center justify-center rounded-md border",
                    style.iconBox,
                  )}
                >
                  <Icon name={style.icon} className="size-5" />
                </span>
                <span
                  className={cn(
                    "rounded border px-2.5 py-1 font-mono text-[0.6875rem] font-medium uppercase tracking-[0.12em]",
                    style.badge,
                  )}
                >
                  {`${item.code} // ${item.badge}`}
                </span>
              </div>

              <h3 className="font-display mt-6 text-2xl font-bold text-fg">
                {item.title}
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-muted sm:text-[0.95rem]">
                {item.description}
              </p>

              <ul className="mt-5 space-y-2.5 text-sm text-fg/90">
                {item.highlights.map((highlight) => (
                  <li key={highlight} className="flex gap-2.5">
                    <span
                      aria-hidden="true"
                      className={cn(
                        "mt-[0.55em] size-1.5 shrink-0 rounded-[1px]",
                        style.bullet,
                      )}
                    />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>

              <ul className="mt-6 flex flex-wrap gap-1.5 border-t border-line pt-4">
                {item.stack.map((tech) => (
                  <li
                    key={tech}
                    className="rounded border border-line-strong bg-bg px-2 py-0.5 font-mono text-[0.7rem] text-muted"
                  >
                    {tech}
                  </li>
                ))}
              </ul>

              {target && href ? (
                <p className="mt-auto pt-5 text-sm">
                  <span className="font-mono text-xs text-muted">
                    {copy.proofLabel}{" "}
                  </span>
                  <a
                    href={href}
                    className="font-medium text-signal underline decoration-signal/40 underline-offset-4 hover:decoration-signal"
                  >
                    {target.title[locale]}
                  </a>
                </p>
              ) : null}
            </article>
          );
        })}
      </div>
    </section>
  );
}
