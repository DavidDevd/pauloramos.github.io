"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { Icon } from "@/components/icons/icon";
import { homeCopy } from "@/data/copy";
import { localeOptions, localizePathname } from "@/i18n/config";
import { cn } from "@/lib/utils";
import type { Locale } from "@/types";

const jumpTo = (id: string) => document.getElementById(id)?.scrollIntoView();

/**
 * The paper tags. Pinned over the studio stage; further down the page they
 * step aside while reading and return on the first scroll up.
 */
export function StudioNav({ locale }: { locale: Locale }) {
  const pathname = usePathname() ?? "/";
  const pt = locale === "pt-BR";
  const copy = homeCopy[locale].index;
  const [open, setOpen] = useState(false);
  const [away, setAway] = useState(false);
  const [current, setCurrent] = useState("home");
  const panelRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 6) return;
      const reading = document.documentElement.dataset.zone === "page";
      setAway(reading && y > last);
      last = y;
      const line = window.innerHeight * 0.4;
      const passed = copy.items.filter((item) => {
        const el = document.getElementById(item.id);
        return el ? el.getBoundingClientRect().top <= line : false;
      });
      setCurrent(passed.at(-1)?.id ?? "home");
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [copy.items]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (panelRef.current?.contains(target)) return;
      if (toggleRef.current?.contains(target)) return;
      setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  return (
    <nav
      aria-label={pt ? "Navegação principal" : "Main navigation"}
      className={cn("st-nav", away && !open && "is-away")}
    >
      <button
        type="button"
        className="hd-tag hd-t1"
        onClick={() => window.scrollTo({ top: 0 })}
      >
        {pt ? "meu estúdio" : "my studio"}
      </button>
      <button
        type="button"
        className="hd-tag hd-t2"
        onClick={() => jumpTo("projects")}
      >
        {pt ? "projetos" : "portfolio"}
      </button>
      <button
        ref={toggleRef}
        type="button"
        className="hd-tag hd-t5"
        aria-expanded={open}
        aria-controls="studio-index"
        onClick={() => setOpen((value) => !value)}
      >
        {copy.label}
        <Icon
          name={open ? "x" : "menu"}
          className="ml-[0.45em] size-[1em] shrink-0"
        />
      </button>
      <a href="#stack" className="hd-tag hd-t3">
        stack &amp; bio
      </a>
      <a href="#contact" className="hd-tag hd-t4">
        {pt ? "falar sobre projeto" : "discuss a project"}
      </a>

      <div ref={panelRef} id="studio-index" className="st-index" hidden={!open}>
        <span className="hd-hole tl" aria-hidden="true" />
        <span className="hd-hole tr" aria-hidden="true" />
        <ul>
          {copy.items.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                aria-current={current === item.id ? "location" : undefined}
                onClick={() => setOpen(false)}
              >
                <span>{item.label}</span>
                <small>{item.hint}</small>
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div
        role="group"
        aria-label={pt ? "Selecionar idioma" : "Select language"}
        className="hd-lang"
      >
        {localeOptions.map((option) => (
          <a
            key={option.locale}
            href={localizePathname(pathname, option.locale)}
            hrefLang={option.locale}
            lang={option.locale}
            aria-label={`${option.shortLabel}: ${option.ariaLabel}`}
            aria-current={option.locale === locale ? "page" : undefined}
          >
            {option.shortLabel}
          </a>
        ))}
      </div>
    </nav>
  );
}
