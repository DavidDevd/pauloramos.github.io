import { DeployRecord } from "@/components/home/deploy-record";
import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/ui/button";
import { homeCopy, type PillarAccent } from "@/data/copy";
import { profile } from "@/data/profile";
import { withBasePath } from "@/i18n/config";
import type { BuildInfo } from "@/lib/build-info";
import { cn } from "@/lib/utils";
import type { Locale } from "@/types";

type HeroProps = { locale: Locale; build: BuildInfo };

const pillarStyles: Record<
  PillarAccent,
  { border: string; dot: string; tag: string }
> = {
  signal: {
    border: "border-signal/45 bg-signal/[0.06]",
    dot: "bg-signal",
    tag: "text-signal",
  },
  pulse: {
    border: "border-pulse/40 bg-pulse/[0.05]",
    dot: "bg-pulse",
    tag: "text-pulse",
  },
  glitch: {
    border: "border-glitch/45 bg-glitch/[0.06]",
    dot: "bg-glitch",
    tag: "text-[#FF74B3]",
  },
};

export function Hero({ locale, build }: HeroProps) {
  const copy = homeCopy[locale].hero;

  return (
    <section
      id="home"
      aria-labelledby="hero-title"
      className="relative py-12 sm:py-16 lg:py-20"
    >
      <div
        aria-hidden="true"
        className="bg-grid-obsidian pointer-events-none absolute inset-x-0 top-0 -z-10 h-[34rem] [mask-image:radial-gradient(ellipse_75%_65%_at_40%_25%,#000_35%,transparent_100%)]"
      />

      <div className="grid items-start gap-12 xl:grid-cols-[minmax(0,1fr)_23rem] xl:gap-14">
        <div className="min-w-0 xl:pt-2">
          <div className="inline-flex items-center gap-2.5 rounded-md border border-line-strong bg-surface/90 px-3.5 py-1.5 font-mono text-xs uppercase tracking-[0.14em] text-fg">
            <span className="relative flex size-2 shrink-0" aria-hidden="true">
              <span className="gp-pulse-ring absolute inline-flex size-full rounded-full bg-ok" />
              <span className="relative inline-flex size-2 rounded-full bg-ok" />
            </span>
            <span>{copy.eyebrow}</span>
          </div>

          <h1
            id="hero-title"
            className="font-display mt-7 text-balance text-[clamp(2.25rem,4.6vw,3.85rem)] font-bold leading-[1.04] text-fg"
          >
            {copy.headlinePrefix}
            <span className="gp-glitch-word text-signal">
              {copy.headlineAccent}
            </span>
            {copy.headlineSuffix}
            <span
              aria-hidden="true"
              className="gp-cursor ml-2 inline-block h-[0.78em] w-[0.14em] translate-y-[0.06em] bg-pulse align-baseline"
            />
          </h1>

          <p className="mt-6 max-w-[60ch] text-base leading-relaxed text-muted sm:text-lg sm:leading-relaxed">
            {copy.lede}
          </p>

          <ul
            aria-label={profile.subtitleByLocale[locale]}
            className="mt-7 flex flex-wrap gap-2.5"
          >
            {copy.pillars.map((pillar) => {
              const style = pillarStyles[pillar.accent];
              return (
                <li
                  key={pillar.label}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm font-medium text-fg transition-transform motion-safe:hover:-translate-y-0.5",
                    style.border,
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn("size-2 rounded-[2px]", style.dot)}
                  />
                  <span>{pillar.label}</span>
                  <span
                    className={cn(
                      "font-mono text-[0.6875rem] tracking-[0.12em]",
                      style.tag,
                    )}
                  >
                    {pillar.tag}
                  </span>
                </li>
              );
            })}
          </ul>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Button asChild size="lg" variant="primary">
              <a href="#projects">
                {copy.primaryCta}
                <Icon name="arrowRight" />
              </a>
            </Button>
            <Button asChild size="lg" variant="outline">
              <a
                href={profile.github}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Icon name="github" />
                {copy.githubCta}
              </a>
            </Button>
            <Button asChild size="lg" variant="outline">
              <a href="#contact">
                <Icon name="mail" />
                {copy.contactCta}
              </a>
            </Button>
            <Button asChild size="lg" variant="ghost">
              <a href={withBasePath(profile.resume[locale])}>
                <Icon name="download" />
                {copy.resumeCta}
              </a>
            </Button>
          </div>
        </div>

        <DeployRecord build={build} copy={copy.record} locale={locale} />
      </div>
    </section>
  );
}
