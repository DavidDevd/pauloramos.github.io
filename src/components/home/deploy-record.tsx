import { Icon } from "@/components/icons/icon";
import type { HomeCopy } from "@/data/copy";
import type { BuildInfo } from "@/lib/build-info";
import type { Locale } from "@/types";

type DeployRecordProps = {
  build: BuildInfo;
  copy: HomeCopy["hero"]["record"];
  locale: Locale;
};

const linkClass =
  "rounded-sm text-signal underline decoration-signal/40 underline-offset-4 hover:decoration-signal";

/**
 * The deploy record of the page being viewed. In CI it shows the real
 * commit and run; the deploy job only runs after every gate below passes,
 * so a published page can truthfully mark them as passed. Locally it says
 * so instead of pretending.
 */
export function DeployRecord({ build, copy, locale }: DeployRecordProps) {
  const builtAt = new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(new Date(build.builtAt));

  return (
    <figure className="gp-card overflow-hidden rounded-md">
      <figcaption className="flex items-center justify-between gap-3 border-b border-line bg-raised/70 px-5 py-3.5">
        <span className="inline-flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.12em] text-fg">
          <Icon name="terminal" className="size-3.5 text-signal" />
          {copy.title}
        </span>
        <span className="relative flex size-2 shrink-0" aria-hidden="true">
          {build.isCi ? (
            <span className="gp-pulse-ring absolute inline-flex size-full rounded-full bg-ok" />
          ) : null}
          <span
            className={
              build.isCi
                ? "relative inline-flex size-2 rounded-full bg-ok"
                : "relative inline-flex size-2 rounded-full bg-line-strong"
            }
          />
        </span>
      </figcaption>

      <dl className="grid grid-cols-2 gap-x-5 gap-y-3 border-b border-line px-5 py-4 text-xs sm:text-sm">
        <div>
          <dt className="font-mono text-[0.7rem] uppercase tracking-[0.1em] text-muted">
            {copy.commit}
          </dt>
          <dd className="mt-1 font-mono text-fg">
            {build.commitUrl && build.shortSha ? (
              <a href={build.commitUrl} className={linkClass}>
                {build.shortSha}
              </a>
            ) : (
              <span className="text-muted">local</span>
            )}
          </dd>
        </div>
        <div>
          <dt className="font-mono text-[0.7rem] uppercase tracking-[0.1em] text-muted">
            {copy.builtAt}
          </dt>
          <dd className="mt-1 font-mono text-xs text-fg">
            <time dateTime={build.builtAt}>{builtAt} UTC</time>
          </dd>
        </div>
        {build.isCi ? (
          <>
            <div>
              <dt className="font-mono text-[0.7rem] uppercase tracking-[0.1em] text-muted">
                {copy.branch}
              </dt>
              <dd className="mt-1 font-mono text-fg">{build.branch}</dd>
            </div>
            <div>
              <dt className="font-mono text-[0.7rem] uppercase tracking-[0.1em] text-muted">
                {copy.run}
              </dt>
              <dd className="mt-1 font-mono">
                {build.runUrl ? (
                  <a href={build.runUrl} className={linkClass}>
                    #{build.runId}
                  </a>
                ) : null}
              </dd>
            </div>
          </>
        ) : null}
      </dl>

      <ol className="space-y-2 px-5 py-4 text-sm">
        {copy.gates.map((gate, index) => (
          <li
            key={gate}
            className="record-step flex items-center justify-between gap-3"
            style={{ "--step": index } as React.CSSProperties}
          >
            <span className="flex items-center gap-2.5 text-fg">
              {build.isCi ? (
                <Icon
                  name="circleCheck"
                  className="record-check size-4 shrink-0 text-ok"
                />
              ) : (
                <Icon
                  name="circle"
                  className="size-4 shrink-0 text-line-strong"
                />
              )}
              <span>{gate}</span>
            </span>
            <span className="font-mono text-[0.7rem] uppercase tracking-wider text-muted">
              {build.isCi ? "PASS" : "GATE"}
            </span>
          </li>
        ))}
        <li
          className="record-step flex items-center gap-2.5 border-t border-line pt-3 font-medium text-fg"
          style={{ "--step": copy.gates.length } as React.CSSProperties}
        >
          {build.isCi ? (
            <Icon
              name="circleCheck"
              className="record-check size-4 shrink-0 text-pulse"
            />
          ) : (
            <Icon name="circle" className="size-4 shrink-0 text-line-strong" />
          )}
          <span className={build.isDeploy ? "text-pulse" : "text-fg"}>
            {build.isDeploy
              ? copy.published
              : build.isCi
                ? copy.checkOnly
                : copy.localTitle}
          </span>
        </li>
      </ol>

      <p className="border-t border-line bg-bg/50 px-5 py-3 text-xs leading-relaxed text-muted">
        {build.isCi ? copy.ciNote : copy.localNote}
      </p>
    </figure>
  );
}
