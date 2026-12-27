"use client";
/* eslint-disable @next/next/no-img-element */

import { useState } from "react";

import { CopyEmail } from "@/components/home/copy-email";
import { Tilt } from "@/components/home/tilt";
import { Icon } from "@/components/icons/icon";
import type { IconName } from "@/components/icons/icon-registry";
import { homeCopy } from "@/data/copy";
import { profile } from "@/data/profile";
import { withBasePath } from "@/i18n/config";
import type { Locale } from "@/types";

type Line = {
  readonly label: string;
  readonly value: string;
  readonly href: string;
  readonly icon: IconName;
  /** What the phone display shows while the line is focused. */
  readonly display: string;
  readonly external?: boolean;
};

/** Speed dial: the keys on the phone match the numbered lines on the card. */
export function Contact({ locale }: { locale: Locale }) {
  const copy = homeCopy[locale].contact;
  const pt = locale === "pt-BR";
  const [dialing, setDialing] = useState<number | null>(null);

  const lines: readonly Line[] = [
    {
      label: copy.whatsapp,
      value: profile.whatsapp.display,
      href: profile.whatsapp.href,
      icon: "message",
      display: "WHATS",
      external: true,
    },
    {
      label: copy.linkedin,
      value: "paulo-ramos",
      href: profile.linkedin,
      icon: "linkedin",
      display: "LINKED",
      external: true,
    },
    {
      label: copy.github,
      value: profile.githubHandle,
      href: profile.github,
      icon: "github",
      display: "GITHUB",
      external: true,
    },
    {
      label: copy.resume,
      value: copy.resumeFile,
      href: withBasePath(profile.resume[locale]),
      icon: "download",
      display: "PDF",
    },
  ];

  const watch = (index: number) => ({
    onPointerEnter: () => setDialing(index),
    onPointerLeave: () => setDialing(null),
    onFocus: () => setDialing(index),
    onBlur: () => setDialing(null),
  });
  const external = { target: "_blank", rel: "noopener noreferrer" };

  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="st-contact"
    >
      <div className="st-wrap st-contact-grid">
        <Tilt className="st-phone" max={9}>
          <div className={dialing === null ? "" : "is-ringing"}>
            <img
              src={withBasePath("/images/brick-phone.webp")}
              alt=""
              width={460}
              height={1594}
              loading="lazy"
              decoding="async"
            />
            <span className="st-phone-display" aria-hidden="true">
              {dialing === null
                ? pt
                  ? "LIGUE"
                  : "CALL"
                : lines[dialing].display}
            </span>
            {lines.map((line, index) => (
              <a
                key={line.label}
                href={line.href}
                className="st-phone-key"
                data-key={index + 1}
                data-active={dialing === index || undefined}
                aria-hidden="true"
                tabIndex={-1}
                {...(line.external ? external : {})}
                {...watch(index)}
              />
            ))}
          </div>
        </Tilt>

        <div className="st-contact-card">
          <span className="hd-hole tl" aria-hidden="true" />
          <span className="hd-hole tr" aria-hidden="true" />
          <span className="hd-hole bl" aria-hidden="true" />
          <span className="hd-hole br" aria-hidden="true" />
          <p className="st-contact-script" aria-hidden="true">
            {pt ? "me liga" : "call me"}
          </p>
          <h2 id="contact-title">{pt ? "VAMOS CONVERSAR" : "LET'S TALK"}</h2>
          <p className="st-contact-text">{copy.text}</p>

          <div className="st-contact-mail">
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
            <CopyEmail
              email={profile.email}
              labels={{
                copy: copy.copy,
                copied: copy.copied,
                copyFailed: copy.copyFailed,
              }}
            />
          </div>

          <ol>
            {lines.map((line, index) => (
              <li key={line.label}>
                <a
                  href={line.href}
                  {...(line.external ? external : {})}
                  {...watch(index)}
                >
                  <kbd aria-hidden="true">{index + 1}</kbd>
                  <span>{line.label}</span>
                  <span>{line.value}</span>
                  <Icon name={line.icon} className="size-4" />
                </a>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
