import { Icon } from "@/components/icons/icon";
import { siteConfig } from "@/config/site";
import { homeCopy } from "@/data/copy";
import { profile } from "@/data/profile";
import type { BuildInfo } from "@/lib/build-info";
import type { Locale } from "@/types";

type FooterProps = { locale: Locale; build: BuildInfo };

export function Footer({ locale, build }: FooterProps) {
  const copy = homeCopy[locale].footer;
  const rail = homeCopy[locale].rail;
  const year = new Date(build.builtAt).getUTCFullYear();

  return (
    <footer className="mt-8 border-t border-line bg-surface/50">
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-5 px-5 py-8 text-sm text-muted sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-10">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="font-wide font-semibold text-fg">
            © {year} {profile.name}
          </span>
          <span
            className="hidden text-line-strong sm:inline"
            aria-hidden="true"
          >
            /
          </span>
          <span className="inline-flex items-center gap-2 font-mono text-xs text-muted">
            <span className="relative flex size-2" aria-hidden="true">
              <span className="gp-pulse-ring absolute inline-flex size-full rounded-full bg-ok" />
              <span className="relative inline-flex size-2 rounded-full bg-ok" />
            </span>
            {rail.statusBadge}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <a
            href={profile.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-sm text-muted transition-colors hover:text-signal"
          >
            <Icon name="github" className="size-4" />
            <span>{profile.githubHandle}</span>
          </a>
          <a
            href={profile.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-sm text-muted transition-colors hover:text-signal"
          >
            <Icon name="linkedin" className="size-4" />
            <span>LinkedIn</span>
          </a>
          <a
            href={`mailto:${profile.email}`}
            className="inline-flex items-center gap-1.5 rounded-sm text-muted transition-colors hover:text-signal"
          >
            <Icon name="mail" className="size-4" />
            <span>{profile.email}</span>
          </a>
          <span
            className="hidden text-line-strong sm:inline"
            aria-hidden="true"
          >
            |
          </span>
          {build.commitUrl && build.shortSha ? (
            <span className="font-mono text-xs">
              {copy.build}{" "}
              <a
                href={build.commitUrl}
                className="rounded-sm text-fg underline decoration-line-strong underline-offset-4 hover:text-signal hover:decoration-signal"
              >
                {build.shortSha}
              </a>
            </span>
          ) : (
            <span className="font-mono text-xs">{copy.localBuild}</span>
          )}
          <a
            href={siteConfig.repository}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-sm font-mono text-xs underline decoration-line-strong underline-offset-4 hover:text-fg hover:decoration-signal"
          >
            {copy.source}
          </a>
        </div>
      </div>
    </footer>
  );
}
