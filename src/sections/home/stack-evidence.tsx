"use client";

import { lazy, Suspense, useEffect, useRef, useState } from "react";

import { Icon } from "@/components/icons/icon";
import { homeCopy } from "@/data/copy";
import type { Locale } from "@/types";

const StackMatrix = lazy(async () => {
  const { StackMatrix } = await import("@/sections/home/stack-matrix");
  return { default: StackMatrix };
});

/**
 * The full evidence table, built when someone opens it. It would be over a
 * third of the page's elements, and most visitors never look inside.
 */
export function StackEvidence({ locale }: { locale: Locale }) {
  const copy = homeCopy[locale].stack;
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const [opened, setOpened] = useState(false);

  // It may have been opened before React was ready to hear about it.
  useEffect(() => {
    if (detailsRef.current?.open) setOpened(true);
  }, []);

  return (
    <details
      ref={detailsRef}
      id="evidence"
      className="st-evidence"
      onToggle={(event) => {
        if (event.currentTarget.open) setOpened(true);
      }}
    >
      <summary>
        <span>{copy.title}</span>
        <Icon name="arrowRight" className="size-5" />
      </summary>
      {opened ? (
        <Suspense fallback={null}>
          <StackMatrix locale={locale} />
        </Suspense>
      ) : null}
    </details>
  );
}
