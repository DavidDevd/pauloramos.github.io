"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import type { StackHandle } from "@/components/three/stack-client";
import { homeCopy } from "@/data/copy";
import { projectsCatalog } from "@/data/projects";
import { buildCapabilityMatrix, STACK_LAYERS } from "@/domain";
import { withBasePath } from "@/i18n/config";
import { onScrollPause } from "@/lib/on-scroll-pause";
import { watchVisibility } from "@/lib/watch-visibility";
import type { Locale } from "@/types";

/**
 * "Full-stack" taken literally: six slabs that come apart. The canvas is an
 * enhancement; the buttons and the evidence panel carry all the content.
 */
export function StackLab({ locale }: { locale: Locale }) {
  const copy = homeCopy[locale].lab;
  const [selected, setSelected] = useState(0);
  const [ready, setReady] = useState(false);
  const holderRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<StackHandle | null>(null);
  const selectedRef = useRef(0);

  const layers = useMemo(() => {
    const matrix = buildCapabilityMatrix(projectsCatalog);
    return STACK_LAYERS.map((id) => {
      const rows = matrix.filter((row) => row.layer === id);
      const repositories = new Set(rows.flatMap((row) => row.projectSlugs));
      return { id, ...copy.layers[id], rows, repositories: repositories.size };
    });
  }, [copy.layers]);

  useEffect(() => {
    const holder = holderRef.current;
    if (!holder) return;
    let cancelled = false;
    let onScreen = false;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const explode = () => {
      const box = holder.getBoundingClientRect();
      const travel = (window.innerHeight - box.top) / window.innerHeight;
      sceneRef.current?.explode(
        reduced.matches ? 1 : Math.min(1, Math.max(0, (travel - 0.45) / 0.5)),
      );
    };
    const show = () =>
      sceneRef.current?.setVisible(onScreen && !document.hidden);

    const load = async () => {
      const { mountStack } = await import("@/components/three/stack-client");
      if (cancelled) return;
      sceneRef.current = mountStack(holder, {
        layers: layers.map((layer) => ({
          id: layer.id,
          label: layer.name,
          note: copy.repositories(layer.repositories),
        })),
        reducedMotion: reduced.matches,
        onReady: () => setReady(true),
        onSelect: setSelected,
      });
      sceneRef.current.select(selectedRef.current);
      explode();
      show();
    };

    // three.js is only fetched when the visitor gets close to the section, and
    // starts on a pause: waking the graphics card makes a moving page stutter.
    let cancelLoad = () => {};
    const forgetNear = watchVisibility(
      holder,
      (close) => {
        cancelLoad();
        if (!close) return;
        cancelLoad = onScrollPause(() => {
          forgetNear();
          void load();
        });
      },
      "150% 0px",
    );
    const forgetScreen = watchVisibility(holder, (visible) => {
      onScreen = visible;
      show();
    });
    window.addEventListener("scroll", explode, { passive: true });
    document.addEventListener("visibilitychange", show);
    return () => {
      cancelled = true;
      cancelLoad();
      forgetNear();
      forgetScreen();
      window.removeEventListener("scroll", explode);
      document.removeEventListener("visibilitychange", show);
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, [copy, layers]);

  useEffect(() => {
    selectedRef.current = selected;
    sceneRef.current?.select(selected);
  }, [selected]);

  const active = layers[selected];

  return (
    <section id="stack" aria-labelledby="stack-title" className="st-lab">
      <div className="st-wrap st-lab-grid">
        <header className="st-lab-head">
          <h2 id="stack-title" className="st-title">
            {copy.title}
          </h2>
          <p className="st-lead">{copy.description}</p>
        </header>

        <div
          ref={holderRef}
          className="st-lab-canvas"
          data-ready={ready || undefined}
        >
          {ready ? <p className="st-lab-hint">{copy.hint}</p> : null}
        </div>

        <div className="st-lab-panel">
          <ul className="st-layers">
            {layers.map((layer, index) => (
              <li key={layer.id}>
                <button
                  type="button"
                  aria-pressed={index === selected}
                  onClick={() => setSelected(index)}
                >
                  {layer.name}
                </button>
              </li>
            ))}
          </ul>

          <div className="st-proof" aria-live="polite">
            <h3>{active.role}</h3>
            <dl>
              {active.rows.map((row) => (
                <div key={row.technology}>
                  <dt>{row.technology}</dt>
                  <dd>
                    {row.projectSlugs.map((slug) => {
                      const project = projectsCatalog.find(
                        (item) => item.slug === slug,
                      );
                      return project ? (
                        <a
                          key={slug}
                          href={withBasePath(
                            project.caseStudyRef.paths[locale],
                          )}
                        >
                          {project.shortTitle}
                        </a>
                      ) : null;
                    })}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
