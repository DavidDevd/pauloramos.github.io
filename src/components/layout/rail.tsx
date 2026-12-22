"use client";

import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { Icon } from "@/components/icons/icon";
import { caseCopy, homeCopy } from "@/data/copy";
import { navigationData } from "@/data/navigation";
import { profile } from "@/data/profile";
import {
  getLocaleFromPathname,
  localeOptions,
  localizePathname,
  withBasePath,
} from "@/i18n/config";
import { cn } from "@/lib/utils";
import type { Locale } from "@/types";

const CASE_PATH = /^\/(?:en\/)?projects\/[^/]+\/?$/;

type NavItem = { readonly label: string; readonly id: string };

function caseToc(locale: Locale): NavItem[] {
  const copy = caseCopy[locale];
  return [
    { label: copy.problem, id: "problem" },
    { label: copy.architecture, id: "architecture" },
    { label: copy.decisions, id: "decisions" },
    { label: copy.tradeoffs, id: "tradeoffs" },
    { label: copy.failureModes, id: "runbook" },
    { label: copy.productionNext, id: "production" },
    { label: copy.evidence, id: "evidence" },
  ];
}

function useActiveSection(ids: readonly string[]) {
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter((section): section is HTMLElement => section !== null);
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActiveId(visible.target.id);
      },
      { rootMargin: "-18% 0px -62% 0px", threshold: [0, 0.25, 0.5] },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [ids]);

  return activeId;
}

export function Rail() {
  const pathname = usePathname() ?? "/";
  const locale = getLocaleFromPathname(pathname);
  const nav = navigationData[locale];
  const rail = homeCopy[locale].rail;
  const isCasePage = CASE_PATH.test(pathname);
  const homePath = locale === "en-US" ? "/en/" : "/";
  const [isOpen, setIsOpen] = useState(false);

  const items = useMemo<NavItem[]>(
    () =>
      isCasePage
        ? caseToc(locale)
        : nav.links.map((link) => ({
            label: link.label,
            id: link.href.replace("#", ""),
          })),
    [isCasePage, locale, nav.links],
  );
  const ids = useMemo(() => items.map((item) => item.id), [items]);
  const activeId = useActiveSection(ids);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  const close = () => setIsOpen(false);

  const languageSwitcher = (
    <div
      role="group"
      aria-label={nav.languageSwitcher.ariaLabel}
      className="inline-flex rounded-md border border-line bg-surface p-0.5"
    >
      {localeOptions.map((option) => {
        const isCurrent = option.locale === locale;
        return (
          <a
            key={option.locale}
            href={localizePathname(pathname, option.locale)}
            hrefLang={option.locale}
            lang={option.locale}
            // The accessible name must contain the visible "PT"/"EN"
            // (WCAG 2.5.3 label in name) so voice control can target it.
            aria-label={`${option.shortLabel}: ${option.ariaLabel}`}
            aria-current={isCurrent ? "page" : undefined}
            className={cn(
              "inline-flex h-8 min-w-10 items-center justify-center rounded px-2.5 font-mono text-xs font-medium transition-colors",
              isCurrent
                ? "bg-signal text-signal-fg"
                : "text-muted hover:text-fg",
            )}
          >
            {option.shortLabel}
          </a>
        );
      })}
    </div>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-[1200px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-10">
        <a
          href={withBasePath(homePath)}
          className="group inline-flex items-center gap-3 rounded-md"
          onClick={close}
        >
          <span
            aria-hidden="true"
            className="relative flex size-9 shrink-0 items-center justify-center rounded-md border border-line-strong bg-surface font-mono text-sm font-semibold tracking-tight text-fg transition-colors group-hover:border-signal"
          >
            PR
            <span className="absolute -bottom-0.5 -right-0.5 size-2 rounded-[2px] bg-signal" />
          </span>
          <span className="min-w-0">
            <span className="font-wide block text-[0.95rem] font-bold leading-none tracking-tight text-fg">
              {profile.name}
            </span>
            <span className="mt-1 block font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-signal">
              {profile.roleByLocale[locale]}
            </span>
          </span>
        </a>

        <nav
          aria-label={nav.mobile.menuLabel}
          className="hidden items-center gap-1 lg:flex"
        >
          {isCasePage ? (
            <a
              href={withBasePath(`${homePath}#projects`)}
              className="inline-flex items-center gap-2 rounded-md border border-line bg-surface px-3 py-1.5 text-sm text-muted transition-colors hover:border-signal/60 hover:text-fg"
            >
              <Icon name="arrowLeft" className="size-4 text-signal" />
              {caseCopy[locale].back}
            </a>
          ) : (
            <ul className="flex items-center gap-1">
              {items.map((item) => {
                const isActive = activeId === item.id;
                return (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      aria-current={isActive ? "location" : undefined}
                      className={cn(
                        "relative inline-flex h-9 items-center rounded-md px-3 text-sm font-medium transition-colors",
                        isActive
                          ? "bg-raised text-signal"
                          : "text-muted hover:bg-surface hover:text-fg",
                      )}
                    >
                      {item.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          )}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {languageSwitcher}
          <a
            href={isCasePage ? withBasePath(homePath) : "#contact"}
            className="inline-flex h-9 items-center gap-2 rounded-sm bg-white px-3.5 text-sm font-semibold text-signal-fg shadow-gp-signal transition-all hover:bg-signal"
          >
            {rail.cta}
            <Icon name="arrowUpRight" className="size-4" />
          </a>
        </div>

        <button
          type="button"
          className="inline-flex size-10 items-center justify-center rounded-md border border-line-strong bg-surface text-fg transition-colors hover:border-signal lg:hidden"
          aria-expanded={isOpen}
          aria-controls="rail-panel"
          aria-label={isOpen ? nav.mobile.closeLabel : nav.mobile.openLabel}
          onClick={() => setIsOpen((value) => !value)}
        >
          <Icon name={isOpen ? "x" : "menu"} className="size-5" />
        </button>
      </div>

      <div
        id="rail-panel"
        className={cn(
          "border-t border-line bg-bg/95 px-5 pb-6 pt-4 backdrop-blur-md sm:px-8 lg:hidden",
          isOpen ? "block" : "hidden",
        )}
      >
        <div className="mx-auto max-w-[1200px] space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="inline-flex items-center gap-2.5 font-mono text-xs text-muted">
              <span className="relative flex size-2" aria-hidden="true">
                <span className="gp-pulse-ring absolute inline-flex size-full rounded-full bg-ok" />
                <span className="relative inline-flex size-2 rounded-full bg-ok" />
              </span>
              {rail.status}
            </p>
            {languageSwitcher}
          </div>

          <nav aria-label={nav.mobile.menuLabel}>
            {isCasePage ? (
              <>
                <a
                  href={withBasePath(`${homePath}#projects`)}
                  className="mb-4 inline-flex items-center gap-2 rounded-md border border-line bg-surface px-3 py-2 text-sm text-fg hover:border-signal"
                  onClick={close}
                >
                  <Icon name="arrowLeft" className="size-4 text-signal" />
                  {caseCopy[locale].back}
                </a>
                <p className="mb-2 font-mono text-xs uppercase tracking-[0.12em] text-muted">
                  {caseCopy[locale].onThisPage}
                </p>
              </>
            ) : null}
            <ul className="grid gap-1 sm:grid-cols-2">
              {items.map((item) => {
                const isActive = activeId === item.id;
                return (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      aria-current={isActive ? "location" : undefined}
                      onClick={close}
                      className={cn(
                        "flex items-center justify-between rounded-md border px-3 py-2.5 text-sm font-medium transition-colors",
                        isActive
                          ? "border-signal/60 bg-raised text-signal"
                          : "border-transparent bg-surface/60 text-muted hover:border-line-strong hover:text-fg",
                      )}
                    >
                      {item.label}
                      <Icon name="arrowRight" className="size-3.5 opacity-60" />
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-4">
            <a
              href={withBasePath(nav.resume.href)}
              aria-label={nav.resume.ariaLabel}
              className="inline-flex items-center gap-2 rounded-md border border-line-strong bg-surface px-3.5 py-2 text-sm font-medium text-fg hover:border-signal hover:text-signal"
            >
              <Icon name="download" className="size-4" />
              {nav.resume.label}
            </a>

            <ul
              aria-label={rail.contact}
              className="flex items-center gap-1.5 text-muted"
            >
              <li>
                <a
                  href={`mailto:${profile.email}`}
                  aria-label={`${homeCopy[locale].contact.email}: ${profile.email}`}
                  className="inline-flex size-10 items-center justify-center rounded-md border border-line bg-surface hover:border-signal hover:text-fg"
                >
                  <Icon name="mail" className="size-[1.125rem]" />
                </a>
              </li>
              {nav.social.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={link.ariaLabel}
                    className="inline-flex size-10 items-center justify-center rounded-md border border-line bg-surface hover:border-signal hover:text-fg"
                  >
                    {link.icon ? (
                      <Icon name={link.icon} className="size-[1.125rem]" />
                    ) : null}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </header>
  );
}
