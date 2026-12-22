import { CopyEmail } from "@/components/home/copy-email";
import { SectionIntro } from "@/components/home/section-intro";
import { Icon } from "@/components/icons/icon";
import type { IconName } from "@/components/icons/icon-registry";
import { homeCopy } from "@/data/copy";
import { profile } from "@/data/profile";
import { withBasePath } from "@/i18n/config";
import type { Locale } from "@/types";

type Channel = {
  readonly label: string;
  readonly value: string;
  readonly href: string;
  readonly icon: IconName;
  readonly external: boolean;
};

export function Contact({ locale }: { locale: Locale }) {
  const copy = homeCopy[locale].contact;
  const channels: Channel[] = [
    {
      label: copy.github,
      value: profile.githubHandle,
      href: profile.github,
      icon: "github",
      external: true,
    },
    {
      label: copy.linkedin,
      value: "paulo-ramos-b605a9209",
      href: profile.linkedin,
      icon: "linkedin",
      external: true,
    },
    {
      label: copy.whatsapp,
      value: profile.whatsapp.display,
      href: profile.whatsapp.href,
      icon: "message",
      external: true,
    },
    {
      label: copy.resume,
      value: copy.resumeFile,
      href: withBasePath(profile.resume[locale]),
      icon: "download",
      external: false,
    },
  ];

  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="border-t border-line py-20 sm:py-24"
    >
      <div className="flex flex-wrap items-end justify-between gap-6">
        <SectionIntro
          id="contact-title"
          eyebrow={copy.eyebrow}
          title={copy.title}
          description={copy.text}
        />
        <div className="inline-flex items-center gap-2.5 rounded-md border border-ok/40 bg-ok/10 px-3.5 py-2 font-mono text-xs text-ok">
          <span className="relative flex size-2 shrink-0" aria-hidden="true">
            <span className="gp-pulse-ring absolute inline-flex size-full rounded-full bg-ok" />
            <span className="relative inline-flex size-2 rounded-full bg-ok" />
          </span>
          <span>{copy.availability}</span>
        </div>
      </div>

      <p className="mt-4 font-mono text-xs uppercase tracking-[0.1em] text-muted">
        {profile.location.display[locale]} ({profile.location.timeZone})
      </p>

      <div className="gp-card mt-10 overflow-hidden rounded-md">
        <div className="flex flex-col gap-5 border-b border-line bg-raised/40 p-6 sm:flex-row sm:items-end sm:justify-between sm:p-8">
          <div className="min-w-0">
            <p className="font-mono text-xs uppercase tracking-[0.12em] text-signal">
              {copy.email}
            </p>
            <a
              href={`mailto:${profile.email}`}
              className="font-display mt-2 block break-all rounded-sm text-[clamp(1.375rem,3.4vw,2.25rem)] font-bold tracking-tight text-fg underline decoration-line-strong decoration-2 underline-offset-[6px] transition-colors hover:text-signal hover:decoration-signal"
            >
              {profile.email}
            </a>
          </div>
          <CopyEmail
            email={profile.email}
            labels={{
              copy: copy.copy,
              copied: copy.copied,
              copyFailed: copy.copyFailed,
            }}
          />
        </div>

        <ul className="grid sm:grid-cols-2">
          {channels.map((channel, index) => (
            <li
              key={channel.label}
              className={
                index % 2 === 0
                  ? "border-b border-line sm:border-r"
                  : "border-b border-line"
              }
            >
              <a
                href={channel.href}
                {...(channel.external
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
                className="group flex items-center justify-between gap-4 p-6 transition-colors hover:bg-raised/70 sm:px-8"
              >
                <span className="flex min-w-0 items-center gap-4">
                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-md border border-line-strong bg-bg text-muted transition-colors group-hover:border-signal group-hover:text-signal">
                    <Icon name={channel.icon} className="size-5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-mono text-xs uppercase tracking-[0.08em] text-muted">
                      {channel.label}
                    </span>
                    <span className="block truncate font-medium text-fg group-hover:text-signal">
                      {channel.value}
                    </span>
                  </span>
                </span>
                <Icon
                  name="arrowUpRight"
                  className="size-4 shrink-0 text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-signal"
                />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
