"use client";
/* eslint-disable @next/next/no-img-element */

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";

import { BadgeFace, DevBadge } from "@/components/home/dev-badge";
import {
  LaptopScreenPreview,
  LiveSiteLaptopPreview,
} from "@/components/home/laptop-screen-preview";
import { Icon } from "@/components/icons/icon";
import { vdsTelecomCase } from "@/data/production-cases";
import { projectsCatalog } from "@/data/projects";
import { withBasePath } from "@/i18n/config";
import { scrollForStep, stepFromScroll } from "@/lib/scroll-steps";
import { cn } from "@/lib/utils";
import type { Locale } from "@/types";

const ASSETS = {
  /** The studio without Paulo, so he can move in front of it. */
  plate: "/images/hero-studio-plate.webp",
  cut: "/images/hero-paulo-cut.webp",
  casePlate: "/images/laptop-plate.webp",
} as const;

/** How far each hero layer travels with the pointer, in stage pixels. */
const HERO_DEPTH = { plate: -9, wordmark: -3, cut: 10, script: 17, badge: 26 };
const LAPTOP_TILT = { x: 3.2, y: 5.5 };

type CaseMeta = {
  readonly slug: string;
  readonly ticketTitle: string;
  readonly ticketRows: readonly [string, string, string];
  readonly keyLabel: string;
  readonly desc: Record<Locale, string>;
  readonly liveUrl?: string;
};

const CASE_META: readonly CaseMeta[] = [
  {
    slug: "vds-telecom",
    ticketTitle: "VDS TELECOM",
    ticketRows: ["VDS.NET // PROD", "NEXT.JS · FULLSTACK", "2026"],
    keyLabel: "// vds telecom",
    liveUrl: "https://vdstelecom.com.br/",
    desc: {
      "pt-BR":
        "site oficial em produção da provedora VDS.NET: planos por cidade em tempo real, consulta de cobertura por CEP e roteamento regional.",
      "en-US":
        "live production ISP website for VDS.NET: city-based fiber plans, ZIP coverage availability flow and regional WhatsApp routing.",
    },
  },
  {
    slug: "flowstock",
    ticketTitle: "FLOWSTOCK",
    ticketRows: ["REACT + FASTAPI", "FULLSTACK + OPS", "2026"],
    keyLabel: "// flowstock",
    desc: {
      "pt-BR":
        "monólito modular com SPA React, sessões server-side com RBAC, PostgreSQL 17, Caddy, Trivy/SBOM e plano de IA verificável.",
      "en-US":
        "a modular monolith with React SPA, server-side RBAC sessions, PostgreSQL 17, Caddy, Trivy/SBOM and planned AI controls.",
    },
  },
  {
    slug: "projeto-korp",
    ticketTitle: "PROJETO KORP",
    ticketRows: ["GO + ANSIBLE", "PLATFORM + OBS", "2026"],
    keyLabel: "// projeto korp",
    desc: {
      "pt-BR":
        "serviço HTTP em Go com provisionamento Ansible, proxy NGINX e observabilidade completa em Prometheus e Grafana.",
      "en-US":
        "a Go HTTP service with Ansible provisioning, NGINX reverse proxy and end-to-end Prometheus and Grafana observability.",
    },
  },
  {
    slug: "aws-multi-environment-iac",
    ticketTitle: "AWS MULTI-ENV",
    ticketRows: ["TERRAFORM + AWS", "CLOUD / IAC", "2026"],
    keyLabel: "// aws multi-env",
    desc: {
      "pt-BR":
        "infraestrutura modular em Terraform separando dev, staging e prod com menor privilégio, IMDSv2 e produção sem SSH.",
      "en-US":
        "modular Terraform infrastructure isolating dev, staging and prod with least privilege, IMDSv2 and SSH-free production.",
    },
  },
  {
    slug: "aws-ci-cd-pipeline",
    ticketTitle: "AWS CI/CD",
    ticketRows: ["FASTAPI + OIDC", "DELIVERY / CI-CD", "2026"],
    keyLabel: "// aws ci/cd",
    desc: {
      "pt-BR":
        "pipeline GitHub Actions sem chaves estáticas via OIDC, promovendo API FastAPI de dev validado até produção.",
      "en-US":
        "a keyless GitHub Actions pipeline using OIDC, promoting a FastAPI service from verified dev gates to production.",
    },
  },
  {
    slug: "kubernetes-application-stack",
    ticketTitle: "K8S STACK",
    ticketRows: ["KUBERNETES + PG", "ORCHESTRATION", "2026"],
    keyLabel: "// k8s stack",
    desc: {
      "pt-BR":
        "stack conteinerizado em Kubernetes com API FastAPI, PostgreSQL, containers read-only, probes de saúde e HPA.",
      "en-US":
        "a containerized Kubernetes stack with FastAPI, PostgreSQL, read-only containers, health probes and autoscaling.",
    },
  },
];

type Mode = "hero" | "case";

type LaptopDiveProps = {
  locale: Locale;
};

const EASE_OUT = "cubic-bezier(.2,.8,.2,1)";
const EASE_IN = "cubic-bezier(.5,0,.75,0)";
const EASE_GLIDE = "cubic-bezier(.65,0,.35,1)";

export function LaptopDive({ locale }: LaptopDiveProps) {
  const pt = locale === "pt-BR";

  const cases = useMemo(
    () =>
      CASE_META.map((meta) => {
        if (meta.slug === "vds-telecom") {
          return {
            ...meta,
            title: vdsTelecomCase.title,
            casePath: {
              "pt-BR": "/projects/vds-telecom/",
              "en-US": "/en/projects/vds-telecom/",
            } as Record<Locale, string>,
            repository: "",
            project: null,
          };
        }
        const project =
          projectsCatalog.find((item) => item.slug === meta.slug) ??
          projectsCatalog[0];
        return {
          ...meta,
          title: project.title,
          casePath: project.caseStudyRef.paths,
          repository: project.repository,
          project,
        };
      }),
    [],
  );

  const [mode, setMode] = useState<Mode>("hero");
  const [busy, setBusy] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [entered, setEntered] = useState(false);

  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const laptopRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const plateRef = useRef<HTMLImageElement>(null);
  const cutRef = useRef<HTMLImageElement>(null);
  const casePlateRef = useRef<HTMLImageElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);
  const wmRef = useRef<SVGSVGElement>(null);
  const scriptRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const mWmRef = useRef<SVGSVGElement>(null);
  const mScriptRef = useRef<HTMLDivElement>(null);
  const mBadgeRef = useRef<HTMLDivElement>(null);
  const ticketRef = useRef<HTMLDivElement>(null);
  const descRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);

  const modeRef = useRef<Mode>("hero");
  const busyRef = useRef(false);
  const indexRef = useRef(0);
  /** Step the scroll position asks for: 0 studio, 1..n project screens. */
  const targetRef = useRef(0);
  const enteredRef = useRef(false);
  const swayAnimRef = useRef<Animation | null>(null);
  const mSwayAnimRef = useRef<Animation | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  modeRef.current = mode;
  busyRef.current = busy;
  indexRef.current = activeIndex;

  const isReducedMotion = useCallback(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  const isMobile = useCallback(() => {
    if (typeof window === "undefined") return false;
    return window.innerWidth <= 820;
  }, []);

  const fitHero = useCallback(
    (p: { x: number; y: number; s: number; W: number; H: number }) => {
      const wm = wmRef.current;
      const badge = badgeRef.current;
      const script = scriptRef.current;
      if (!wm || !badge || !script) return;

      const vl = Math.max(0, -p.x / p.s);
      const vr = Math.min(1440, (p.W - p.x) / p.s);
      const pad = 18 / p.s;

      wm.style.left = `${vl + 0.6 * pad}px`;
      wm.style.width = `${Math.max(320, vr - vl - 1.2 * pad)}px`;

      const badgeLeft = Math.min(986, vr - pad - 417);
      const vb = Math.min(810, (p.H - p.y) / p.s);
      const badgeTop = Math.min(-165, vb - 56 / p.s - 935);
      badge.style.left = `${badgeLeft}px`;
      badge.style.top = `${badgeTop}px`;

      script.style.left = `${vl + pad + 70}px`;
    },
    [],
  );

  const pose = useCallback((targetMode: Mode) => {
    // The stage, not the window: the page now has a scrollbar.
    const W = stageRef.current?.clientWidth ?? window.innerWidth;
    const H = stageRef.current?.clientHeight ?? window.innerHeight;
    const mobile = window.innerWidth <= 820;
    const u = mobile ? W / 430 : Math.min(W / 1440, H / 900);

    if (mobile) {
      const ticketH = ticketRef.current?.offsetHeight || 156;
      const descH = descRef.current?.offsetHeight || 86;
      const badgeW = mBadgeRef.current?.offsetWidth ?? 0;
      // Written after every measurement, and only where each one is used: on
      // the root they would restyle the whole page once per variable.
      descRef.current?.style.setProperty("--th", `${ticketH}px`);
      mBadgeRef.current?.style.setProperty("--mbs", String(badgeW / 582));

      if (targetMode === "hero") {
        const s = Math.min(W / 650, (0.62 * H) / 810);
        return { s, x: W / 2 - 765 * s, y: H - 790 * s, W, H, mobile };
      }
      const navH = 0.022 * H + 42 + 22;
      const uiBottom = 54 + ticketH + 14 + Math.max(64, descH) + 14;
      const s = Math.min(
        (W - 28) / 905,
        Math.max(0.2, (H - navH - uiBottom) / (762 - 95)),
      );
      return { s, x: W / 2 - 720 * s, y: H - navH - 762 * s, W, H, mobile };
    }

    const cover = Math.max(W / 1440, H / 810);
    if (targetMode === "hero") {
      const s = cover;
      return { s, x: (W - 1440 * s) / 2, y: 0, W, H, mobile };
    }

    const top = 66 * u;
    const fit = (H - top - 28 * u) / (762 - 79);
    if (fit >= cover) {
      const s = cover;
      const y = Math.min(0, Math.max(H - 810 * s, top - 79 * s));
      return { s, x: (W - 1440 * s) / 2, y, W, H, mobile };
    }
    const s = fit;
    return { s, x: (W - 1440 * s) / 2, y: top - 79 * fit, W, H, mobile };
  }, []);

  const place = useCallback(
    (targetMode: Mode) => {
      const frame = frameRef.current;
      const stage = stageRef.current;
      if (!frame || !stage) return;

      const p = pose(targetMode);
      frame.style.transform = `translate(${p.x}px, ${p.y}px) scale(${p.s})`;
      frame.classList.toggle("m-fade", p.mobile);
      frame.classList.toggle("d-fade", !p.mobile);
      frame.classList.toggle("m-case", targetMode === "case");
      stage.classList.toggle("m-case", targetMode === "case");

      if (!p.mobile && targetMode === "hero") {
        fitHero(p);
      }
    },
    [fitHero, pose],
  );

  /** How long the frame and the edges of its photos take to change pose. */
  const setGlide = useCallback((time: string) => {
    for (const ref of [frameRef, plateRef, casePlateRef]) {
      ref.current?.style.setProperty("--glide", time);
    }
  }, []);

  const stopSway = useCallback(() => {
    swayAnimRef.current?.cancel();
    swayAnimRef.current = null;
    mSwayAnimRef.current?.cancel();
    mSwayAnimRef.current = null;
  }, []);

  // Swings a few times and settles. An endless loop would keep repainting the
  // whole portrait; hovering or dragging the badge sets it moving again.
  const startSway = useCallback(() => {
    if (isReducedMotion()) return;
    stopSway();
    const swing = (el: HTMLElement | null) =>
      el?.animate(
        [0, -1.3, 1.05, -0.8, 0.55, -0.32, 0.14, 0].map((angle) => ({
          transform: `rotate(${angle}deg)`,
          easing: "ease-in-out",
        })),
        { duration: 9000 },
      ) ?? null;
    swayAnimRef.current = swing(badgeRef.current);
    mSwayAnimRef.current = swing(mBadgeRef.current);
  }, [isReducedMotion, stopSway]);

  const caseIn = useCallback(
    (first: boolean) => {
      const rm = isReducedMotion();
      const ticket = ticketRef.current;
      const desc = descRef.current;
      const mobile = isMobile();
      const baseTransform = mobile ? "translateX(-50%) " : "";

      if (ticket) {
        ticket.getAnimations().forEach((a) => a.cancel());
        if (rm) {
          ticket.style.opacity = "1";
          ticket.style.transform = mobile ? "translateX(-50%)" : "none";
        } else {
          ticket.animate(
            [
              {
                opacity: 0,
                transform: `${baseTransform}translateY(-60px) rotate(-6deg)`,
              },
              {
                opacity: 1,
                transform: `${baseTransform}translateY(6px) rotate(1.2deg)`,
                offset: 0.7,
              },
              {
                opacity: 1,
                transform: mobile ? "translateX(-50%)" : "none",
              },
            ],
            {
              duration: 800,
              delay: first ? 150 : 0,
              easing: EASE_OUT,
              fill: "both",
            },
          );
        }
      }

      if (desc) {
        const children = Array.from(desc.children) as HTMLElement[];
        children.forEach((child, k) => {
          child.getAnimations().forEach((a) => a.cancel());
          if (rm) {
            child.style.opacity = "1";
            child.style.transform = "none";
          } else {
            child.animate(
              [
                { opacity: 0, transform: "translateY(14px)" },
                { opacity: 1, transform: "none" },
              ],
              {
                duration: 600,
                delay: (first ? 250 : 80) + k * 70,
                easing: EASE_OUT,
                fill: "both",
              },
            );
          }
        });
      }
    },
    [isMobile, isReducedMotion],
  );

  const caseOut = useCallback(() => {
    const rm = isReducedMotion();
    const ticket = ticketRef.current;
    const desc = descRef.current;
    const mobile = isMobile();
    const baseTransform = mobile ? "translateX(-50%) " : "";

    const promises: Promise<unknown>[] = [];
    if (ticket) {
      if (rm) {
        ticket.style.opacity = "0";
      } else {
        const anim = ticket.animate(
          [
            { opacity: 1, transform: mobile ? "translateX(-50%)" : "none" },
            {
              opacity: 0,
              transform: `${baseTransform}translateY(-40px) rotate(4deg)`,
            },
          ],
          { duration: 380, easing: EASE_IN, fill: "forwards" },
        );
        promises.push(anim.finished.catch(() => undefined));
      }
    }
    if (desc) {
      const children = Array.from(desc.children) as HTMLElement[];
      children.forEach((child, k) => {
        if (rm) {
          child.style.opacity = "0";
        } else {
          const anim = child.animate(
            [
              { opacity: 1, transform: "none" },
              { opacity: 0, transform: "translateY(-10px)" },
            ],
            {
              duration: 300,
              delay: k * 40,
              easing: EASE_IN,
              fill: "forwards",
            },
          );
          promises.push(anim.finished.catch(() => undefined));
        }
      });
    }
    return Promise.all(promises);
  }, [isMobile, isReducedMotion]);

  const arriveCase = useCallback(
    (targetIndex: number) => {
      const rm = isReducedMotion();
      setActiveIndex(targetIndex);
      indexRef.current = targetIndex;
      setMode("case");
      modeRef.current = "case";

      if (plateRef.current) plateRef.current.style.visibility = "hidden";
      if (cutRef.current) cutRef.current.style.opacity = "0";

      const screen = screenRef.current;
      const flash = flashRef.current;
      if (screen) {
        screen.getAnimations().forEach((a) => a.cancel());
        screen.style.opacity = "1";
      }
      if (flash && !rm) {
        flash.animate(
          [{ opacity: 0 }, { opacity: 0.55, offset: 0.25 }, { opacity: 0 }],
          { duration: 600, easing: "ease-out" },
        );
      }

      slideRefs.current.forEach((el, idx) => {
        if (!el) return;
        el.getAnimations().forEach((a) => a.cancel());
        if (idx === targetIndex) {
          if (rm) {
            el.style.opacity = "1";
            el.style.transform = "scale(1)";
          } else {
            el.animate(
              [
                { opacity: 0, transform: "scale(1.06)" },
                { opacity: 1, transform: "scale(1)" },
              ],
              { duration: 700, easing: EASE_OUT, fill: "both" },
            );
          }
        } else {
          el.style.opacity = "0";
        }
      });

      requestAnimationFrame(() => {
        place("case");
        caseIn(true);
      });

      window.setTimeout(
        () => {
          frameRef.current?.classList.remove("glide");
          setBusy(false);
          busyRef.current = false;
        },
        rm ? 0 : 700,
      );
    },
    [caseIn, isReducedMotion, place],
  );

  const toCase = useCallback(
    async (targetIndex: number) => {
      if (busyRef.current || modeRef.current === "case") return;
      setBusy(true);
      busyRef.current = true;
      stopSway();

      const rm = isReducedMotion();
      const heroEls = {
        wms: [wmRef.current, mWmRef.current].filter(Boolean) as Element[],
        scripts: [scriptRef.current, mScriptRef.current].filter(
          Boolean,
        ) as Element[],
        badges: [badgeRef.current, mBadgeRef.current].filter(
          Boolean,
        ) as Element[],
      };

      if (!rm) {
        heroEls.wms.forEach((el) =>
          el.animate(
            [
              { opacity: 1, transform: "none" },
              { opacity: 0, transform: "translateY(-40px)" },
            ],
            { duration: 380, easing: EASE_IN, fill: "forwards" },
          ),
        );
        heroEls.scripts.forEach((el) =>
          el.animate([{ opacity: 1 }, { opacity: 0 }], {
            duration: 380,
            easing: EASE_IN,
            fill: "forwards",
          }),
        );
        heroEls.badges.forEach((el) =>
          el.animate(
            [
              { opacity: 1, transform: "none" },
              { opacity: 0, transform: "translateY(-110%) rotate(-6deg)" },
            ],
            { duration: 380, easing: EASE_IN, fill: "forwards" },
          ),
        );
        await new Promise((r) => window.setTimeout(r, 330));
      } else {
        [...heroEls.wms, ...heroEls.scripts, ...heroEls.badges].forEach(
          (el) => {
            (el as HTMLElement).style.opacity = "0";
          },
        );
      }

      const casePlate = casePlateRef.current;
      const plate = plateRef.current;
      const cut = cutRef.current;
      const frame = frameRef.current;

      if (rm) {
        place("case");
        if (plate) plate.style.visibility = "hidden";
        if (cut) cut.style.opacity = "0";
        if (casePlate) casePlate.style.opacity = "1";
        arriveCase(targetIndex);
        return;
      }

      // Cinematic GPU laptop dive: camera pushes directly into Paulo's silver laptop
      // while the straight-on studio laptop glides forward with 3D perspective focus.
      setGlide("1.15s");
      frame?.classList.add("glide");
      place("case");

      const diveOrigin = "71% 64%";
      const diveTasks: Promise<unknown>[] = [];

      if (plate) {
        plate.style.transformOrigin = diveOrigin;
        const a = plate.animate(
          [
            { transform: "scale(1)", filter: "blur(0px)", opacity: 1 },
            {
              transform: "scale(1.65) translate(-6%, -4%)",
              filter: "blur(6px)",
              opacity: 0.72,
              offset: 0.55,
            },
            {
              transform: "scale(2.35) translate(-12%, -8%)",
              filter: "blur(14px)",
              opacity: 0,
            },
          ],
          { duration: 1050, easing: EASE_GLIDE, fill: "forwards" },
        );
        diveTasks.push(a.finished.catch(() => undefined));
      }

      if (cut) {
        cut.style.transformOrigin = diveOrigin;
        const a = cut.animate(
          [
            { transform: "scale(1)", filter: "blur(0px)", opacity: 1 },
            {
              transform: "scale(1.65) translate(-6%, -4%)",
              filter: "blur(6px)",
              opacity: 0.5,
              offset: 0.5,
            },
            {
              transform: "scale(2.35) translate(-12%, -8%)",
              filter: "blur(14px)",
              opacity: 0,
            },
          ],
          { duration: 920, easing: EASE_GLIDE, fill: "forwards" },
        );
        diveTasks.push(a.finished.catch(() => undefined));
      }

      if (casePlate) {
        // Also ends its edge transition: it fades in with its final soft edges.
        casePlate.getAnimations().forEach((a) => a.cancel());
        const a = casePlate.animate(
          [
            {
              opacity: 0,
              transform: "perspective(1200px) rotateY(-16deg) scale(0.76)",
              filter: "blur(10px)",
            },
            {
              opacity: 0.92,
              transform: "perspective(1200px) rotateY(-4deg) scale(0.96)",
              filter: "blur(2px)",
              offset: 0.65,
            },
            {
              opacity: 1,
              transform: "perspective(1200px) rotateY(0deg) scale(1)",
              filter: "blur(0px)",
            },
          ],
          { duration: 1120, delay: 140, easing: EASE_OUT, fill: "forwards" },
        );
        diveTasks.push(a.finished.catch(() => undefined));
      }

      await Promise.all(diveTasks);

      if (plate) {
        plate.getAnimations().forEach((a) => a.cancel());
        plate.style.visibility = "hidden";
        plate.style.transform = "";
        plate.style.filter = "";
        plate.style.opacity = "1";
      }
      if (cut) {
        cut.getAnimations().forEach((a) => a.cancel());
        cut.style.opacity = "0";
        cut.style.transform = "";
        cut.style.filter = "";
      }
      if (casePlate) {
        casePlate.getAnimations().forEach((a) => a.cancel());
        casePlate.style.opacity = "1";
        casePlate.style.transform = "";
        casePlate.style.filter = "";
      }
      arriveCase(targetIndex);
    },
    [arriveCase, isReducedMotion, place, stopSway, setGlide],
  );

  const toHero = useCallback(async () => {
    if (busyRef.current || modeRef.current === "hero") return;
    setBusy(true);
    busyRef.current = true;

    const rm = isReducedMotion();
    const screen = screenRef.current;
    const plate = plateRef.current;
    const cut = cutRef.current;
    const casePlate = casePlateRef.current;
    const frame = frameRef.current;

    const outPromise = caseOut();
    if (screen) {
      if (rm) {
        screen.style.opacity = "0";
      } else {
        screen.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 300,
          easing: EASE_IN,
          fill: "forwards",
        });
      }
    }
    await outPromise;

    setMode("hero");
    modeRef.current = "hero";

    setGlide("0.9s");
    if (!rm) frame?.classList.add("glide");
    place("hero");

    if (plate) {
      plate.style.transformOrigin = "center center";
      plate.style.visibility = "visible";
    }
    if (cut) {
      cut.style.transformOrigin = "center center";
    }

    if (rm) {
      if (cut) cut.style.opacity = "1";
      if (casePlate) casePlate.style.opacity = "0";
      [
        wmRef.current,
        mWmRef.current,
        scriptRef.current,
        mScriptRef.current,
        badgeRef.current,
        mBadgeRef.current,
      ].forEach((el) => {
        if (!el) return;
        el.getAnimations().forEach((a) => a.cancel());
        (el as HTMLElement).style.opacity = "1";
        (el as HTMLElement).style.transform = "none";
      });
      setBusy(false);
      busyRef.current = false;
      return;
    }

    cut?.animate(
      [
        { opacity: 0, transform: "scale(1.12)", filter: "blur(8px)" },
        { opacity: 1, transform: "scale(1)", filter: "blur(0px)" },
      ],
      {
        duration: 900,
        easing: EASE_OUT,
        fill: "forwards",
      },
    );

    casePlate?.animate(
      [
        {
          opacity: 1,
          transform: "perspective(1200px) rotateY(0deg) scale(1)",
          filter: "blur(0px)",
        },
        {
          opacity: 0,
          transform: "perspective(1200px) rotateY(-12deg) scale(0.84)",
          filter: "blur(12px)",
        },
      ],
      { duration: 800, easing: EASE_GLIDE, fill: "forwards" },
    );

    plate?.animate(
      [
        { transform: "scale(1.12)", filter: "blur(8px)" },
        { transform: "scale(1)", filter: "blur(0px)" },
      ],
      { duration: 900, easing: EASE_OUT, fill: "both" },
    );

    window.setTimeout(() => {
      [wmRef.current, mWmRef.current].forEach((el) =>
        el?.animate(
          [
            { opacity: 0, transform: "translateY(40px)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 700, easing: EASE_OUT, fill: "forwards" },
        ),
      );
      [scriptRef.current, mScriptRef.current].forEach((el) =>
        el?.animate(
          [
            { opacity: 0, clipPath: "inset(0 100% 0 0)" },
            { opacity: 1, clipPath: "inset(0 0 0 0)" },
          ],
          {
            duration: 700,
            delay: 250,
            easing: "cubic-bezier(.5,0,.3,1)",
            fill: "forwards",
          },
        ),
      );
      const badgeAnims = [badgeRef.current, mBadgeRef.current]
        .filter(Boolean)
        .map((el) =>
          el!.animate(
            [
              { opacity: 0, transform: "translateY(-110%) rotate(6deg)" },
              {
                opacity: 1,
                transform: "translateY(0) rotate(-2deg)",
                offset: 0.7,
              },
              { opacity: 1, transform: "rotate(0deg)" },
            ],
            { duration: 1100, easing: EASE_OUT, fill: "forwards" },
          ),
        );
      badgeAnims[0]?.finished
        .then(() => {
          if (modeRef.current === "hero") startSway();
        })
        .catch(() => undefined);
    }, 250);

    window.setTimeout(() => {
      frame?.classList.remove("glide");
      setBusy(false);
      busyRef.current = false;
    }, 1000);
  }, [caseOut, isReducedMotion, place, startSway, setGlide]);

  const swapTo = useCallback(
    async (nextIdx: number) => {
      if (busyRef.current || modeRef.current !== "case") return;
      setBusy(true);
      busyRef.current = true;

      const rm = isReducedMotion();
      const prevIdx = indexRef.current;
      const direction = nextIdx > prevIdx ? 1 : -1;
      const oldSlide = slideRefs.current[prevIdx];
      const newSlide = slideRefs.current[nextIdx];

      const tasks: Promise<unknown>[] = [caseOut()];
      if (oldSlide) {
        if (rm) {
          oldSlide.style.opacity = "0";
        } else {
          tasks.push(
            oldSlide
              .animate(
                [
                  { opacity: 1, transform: "perspective(1600px)" },
                  {
                    opacity: 0,
                    transform: `perspective(1600px) translateX(${-9 * direction}%) rotateY(${22 * direction}deg) scale(0.94)`,
                  },
                ],
                { duration: 350, easing: EASE_IN, fill: "forwards" },
              )
              .finished.catch(() => undefined),
          );
        }
      }
      await Promise.all(tasks);

      setActiveIndex(nextIdx);
      indexRef.current = nextIdx;

      if (flashRef.current && !rm) {
        flashRef.current.animate(
          [{ opacity: 0 }, { opacity: 0.35, offset: 0.28 }, { opacity: 0 }],
          { duration: 420, easing: "ease-out" },
        );
      }

      if (newSlide) {
        newSlide.getAnimations().forEach((a) => a.cancel());
        if (rm) {
          newSlide.style.opacity = "1";
          newSlide.style.transform = "scale(1)";
        } else {
          newSlide.animate(
            [
              {
                opacity: 0,
                transform: `perspective(1600px) translateX(${12 * direction}%) rotateY(${-26 * direction}deg) scale(0.94)`,
              },
              { opacity: 1, transform: "perspective(1600px)" },
            ],
            { duration: 560, easing: EASE_OUT, fill: "both" },
          );
        }
      }

      requestAnimationFrame(() => {
        place("case");
        caseIn(false);
      });

      window.setTimeout(
        () => {
          setBusy(false);
          busyRef.current = false;
        },
        rm ? 0 : 520,
      );
    },
    [caseIn, caseOut, isReducedMotion, place],
  );

  /** Native scroll drives the stage; every control just moves the scroll. */
  const goToStep = useCallback(
    (step: number) => {
      const track = trackRef.current;
      const stage = stageRef.current;
      if (!track || !stage) return;
      const top = track.getBoundingClientRect().top + window.scrollY;
      const distance = track.offsetHeight - stage.offsetHeight;
      window.scrollTo({
        top: top + scrollForStep(step, { distance, steps: cases.length }),
      });
    },
    [cases.length],
  );

  const stepNext = useCallback(() => {
    const current = modeRef.current === "hero" ? 0 : indexRef.current + 1;
    if (current >= cases.length) {
      document.getElementById("pillars")?.scrollIntoView();
      return;
    }
    goToStep(current + 1);
  }, [cases.length, goToStep]);

  const stepPrev = useCallback(() => {
    if (modeRef.current !== "case") return;
    goToStep(indexRef.current);
  }, [goToStep]);

  /** Moves the stage towards the scrolled step, one transition at a time. */
  const reconcile = useCallback(() => {
    if (!enteredRef.current || busyRef.current) return;
    const target = targetRef.current;
    if (modeRef.current === "hero") {
      if (target > 0) void toCase(target - 1);
    } else if (target === 0) {
      void toHero();
    } else if (target - 1 !== indexRef.current) {
      void swapTo(target - 1);
    }
  }, [swapTo, toCase, toHero]);

  useEffect(() => {
    if (!busy && entered) reconcile();
  }, [busy, entered, reconcile]);

  useEffect(() => {
    let timer = 0;
    const read = () => {
      const track = trackRef.current;
      const stage = stageRef.current;
      if (!track || !stage) return;
      const rect = track.getBoundingClientRect();
      const step = stepFromScroll({
        scrolled: -rect.top,
        distance: rect.height - stage.offsetHeight,
        steps: cases.length,
      });
      const past = rect.bottom < stage.offsetHeight * 0.55;
      document.documentElement.dataset.zone = past
        ? "page"
        : step > 0
          ? "case"
          : "hero";
      if (step === targetRef.current) return;
      targetRef.current = step;
      // Long jumps fly over several steps; only the one it lands on counts.
      window.clearTimeout(timer);
      timer = window.setTimeout(reconcile, 90);
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
      delete document.documentElement.dataset.zone;
    };
  }, [cases.length, reconcile]);

  // Depth: every layer follows the pointer by its own distance.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const target = { x: 0, y: 0 };
    const now = { x: 0, y: 0 };
    let frame = 0;

    const shift = (el: Element | null, depth: number) => {
      if (!el) return;
      (el as HTMLElement).style.translate =
        `${(now.x * depth).toFixed(2)}px ${(now.y * depth * 0.55).toFixed(2)}px`;
    };
    const paint = () => {
      now.x += (target.x - now.x) * 0.09;
      now.y += (target.y - now.y) * 0.09;
      shift(plateRef.current, HERO_DEPTH.plate);
      shift(wmRef.current, HERO_DEPTH.wordmark);
      shift(cutRef.current, HERO_DEPTH.cut);
      shift(scriptRef.current, HERO_DEPTH.script);
      shift(badgeRef.current, HERO_DEPTH.badge);
      if (laptopRef.current) {
        laptopRef.current.style.transform = `perspective(1700px) rotateX(${(-now.y * LAPTOP_TILT.x).toFixed(3)}deg) rotateY(${(now.x * LAPTOP_TILT.y).toFixed(3)}deg)`;
      }
      glareRef.current?.style.setProperty(
        "--glare",
        `${(now.x * 46).toFixed(1)}%`,
      );
      const moving =
        Math.abs(target.x - now.x) > 0.002 ||
        Math.abs(target.y - now.y) > 0.002;
      frame = moving ? requestAnimationFrame(paint) : 0;
    };
    const aim = (x: number, y: number) => {
      target.x = x;
      target.y = y;
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || isMobile() || isReducedMotion()) {
        return;
      }
      const box = stage.getBoundingClientRect();
      aim(
        ((event.clientX - box.left) / box.width) * 2 - 1,
        ((event.clientY - box.top) / box.height) * 2 - 1,
      );
    };
    const onLeave = () => aim(0, 0);

    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
    };
  }, [isMobile, isReducedMotion]);

  // Layout placement & resize listener
  useEffect(() => {
    place(modeRef.current);
    const onResize = () => {
      frameRef.current?.classList.remove("glide");
      place(modeRef.current);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [place]);

  // Entrance choreography (runs once after fonts + plate ready, capped by 2.5s + 4s failsafe)
  useEffect(() => {
    const runEntrance = () => {
      if (enteredRef.current) return;
      enteredRef.current = true;
      setEntered(true);

      // A deep link or restored scroll goes straight to a project screen.
      if (isReducedMotion() || targetRef.current > 0) return;

      [wmRef.current, mWmRef.current].forEach((el) => {
        el?.animate(
          [
            {
              opacity: 0,
              transform: "translateY(60px)",
              clipPath: "inset(100% 0 0 0)",
            },
            {
              opacity: 1,
              transform: "none",
              clipPath: "inset(0 0 0 0)",
            },
          ],
          { duration: 1100, delay: 260, easing: EASE_OUT, fill: "both" },
        );
      });

      [scriptRef.current, mScriptRef.current].forEach((el) => {
        el?.animate(
          [
            { opacity: 0, clipPath: "inset(0 100% 0 0)" },
            { opacity: 1, clipPath: "inset(0 0 0 0)" },
          ],
          {
            duration: 900,
            delay: 1050,
            easing: "cubic-bezier(.5,0,.3,1)",
            fill: "both",
          },
        );
      });

      const badgeAnims = [badgeRef.current, mBadgeRef.current]
        .filter(Boolean)
        .map((el) =>
          el!.animate(
            [
              { opacity: 0, transform: "translateY(-120%) rotate(8deg)" },
              {
                opacity: 1,
                transform: "translateY(0) rotate(-3deg)",
                offset: 0.6,
              },
              { opacity: 1, transform: "rotate(1.6deg)", offset: 0.8 },
              { opacity: 1, transform: "rotate(0deg)" },
            ],
            { duration: 1500, delay: 700, easing: EASE_OUT, fill: "both" },
          ),
        );

      badgeAnims[0]?.finished
        .then(() => {
          if (modeRef.current === "hero") startSway();
        })
        .catch(() => undefined);

      hintRef.current?.animate([{ opacity: 0 }, { opacity: 0.85 }], {
        duration: 600,
        delay: 1800,
        easing: EASE_OUT,
        fill: "both",
      });
    };

    const plateReady = new Promise<void>((resolve) => {
      const img = plateRef.current;
      if (!img || img.complete) {
        resolve();
        return;
      }
      const done = () => {
        img.removeEventListener("load", done);
        img.removeEventListener("error", done);
        resolve();
      };
      img.addEventListener("load", done);
      img.addEventListener("error", done);
    });

    const fontsReady =
      typeof document !== "undefined" && "fonts" in document
        ? document.fonts.ready
        : Promise.resolve();

    const cap = new Promise<void>((resolve) =>
      window.setTimeout(resolve, 2500),
    );
    const failsafe = window.setTimeout(runEntrance, 4000);

    Promise.race([Promise.all([fontsReady, plateReady]), cap]).then(() => {
      requestAnimationFrame(runEntrance);
    });

    return () => {
      window.clearTimeout(failsafe);
      stopSway();
    };
  }, [isReducedMotion, startSway, stopSway]);

  // Swipe and arrow keys step through the screens; vertical input is native.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const onTouchStart = (e: TouchEvent) => {
      touchStartRef.current =
        e.touches.length === 1
          ? { x: e.touches[0].clientX, y: e.touches[0].clientY }
          : null;
    };
    const onTouchEnd = (e: TouchEvent) => {
      const start = touchStartRef.current;
      const touch = e.changedTouches[0];
      touchStartRef.current = null;
      if (!start || !touch || modeRef.current !== "case") return;
      const dx = touch.clientX - start.x;
      const dy = touch.clientY - start.y;
      if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
      if (dx < 0) stepNext();
      else stepPrev();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (document.documentElement.dataset.zone !== "case") return;
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === "ArrowRight") stepNext();
      else if (e.key === "ArrowLeft") stepPrev();
    };
    stage.addEventListener("touchstart", onTouchStart, { passive: true });
    stage.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("keydown", onKeyDown);
    return () => {
      stage.removeEventListener("touchstart", onTouchStart);
      stage.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [stepNext, stepPrev]);

  const currentCase = cases[activeIndex];
  const counterLabel = `${String(activeIndex + 1).padStart(2, "0")} / ${String(cases.length).padStart(2, "0")}`;

  return (
    <div
      ref={trackRef}
      className="hd-track"
      style={{ "--steps": cases.length } as CSSProperties}
    >
      <div id="projects" className="hd-anchor" aria-hidden="true" />
      <div
        ref={stageRef}
        className={cn(
          "hd-stage",
          mode === "case" && "is-case",
          busy && "is-busy",
        )}
      >
        <h1 className="sr-only">
          {pt
            ? "Paulo Ramos — Desenvolvedor Fullstack"
            : "Paulo Ramos — Fullstack Developer"}
        </h1>

        {/* Photographic 1440x810 Studio Frame */}
        <div ref={frameRef} className="hd-frame d-fade">
          <img
            ref={plateRef}
            src={withBasePath(ASSETS.plate)}
            alt=""
            aria-hidden="true"
            className="hd-plate hd-masked"
            fetchPriority="high"
            decoding="async"
          />

          <svg
            ref={wmRef}
            className="hd-wm"
            viewBox="0 0 1440 260"
            preserveAspectRatio="none"
            aria-hidden="true"
            style={{ opacity: entered ? undefined : 0 }}
          >
            <defs>
              <linearGradient id="hd-wm-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#ffffff" stopOpacity="1" />
                <stop offset="0.5" stopColor="#f1f5f3" stopOpacity="0.9" />
                <stop offset="1" stopColor="#d7e6de" stopOpacity="0.28" />
              </linearGradient>
            </defs>
            <text
              x="14"
              y="214"
              textLength="1412"
              lengthAdjust="spacingAndGlyphs"
              fill="url(#hd-wm-grad)"
            >
              PAULO RAMOS
            </text>
          </svg>

          <img
            ref={cutRef}
            src={withBasePath(ASSETS.cut)}
            alt={
              pt
                ? "Paulo Ramos em estúdio verde esmeralda, ao telefone, segurando um laptop prateado"
                : "Paulo Ramos in a deep emerald studio, on the phone, holding a silver laptop"
            }
            fetchPriority="high"
            className="hd-cut"
            decoding="async"
          />

          <div
            ref={badgeRef}
            className="hd-badge"
            style={{ opacity: entered ? undefined : 0 }}
          >
            <DevBadge locale={locale} />
          </div>

          <div
            ref={scriptRef}
            className="hd-script"
            aria-hidden="true"
            style={{ opacity: entered ? undefined : 0 }}
          >
            full-stack dev
          </div>

          <div ref={laptopRef} className="hd-laptop">
            <img
              ref={casePlateRef}
              src={withBasePath(ASSETS.casePlate)}
              alt=""
              aria-hidden="true"
              className="hd-caseplate hd-masked"
              fetchPriority="low"
              decoding="async"
            />

            {/* Laptop Display Screen (1 Live Production Site + 5 Open-Source Projects) */}
            <div ref={screenRef} className="hd-screen">
              {cases.map((item, idx) => (
                <div
                  key={item.slug}
                  ref={(el) => {
                    slideRefs.current[idx] = el;
                  }}
                  className="absolute inset-0"
                  style={{
                    opacity: idx === activeIndex && mode === "case" ? 1 : 0,
                    zIndex: idx === activeIndex ? 2 : 1,
                  }}
                >
                  {item.project ? (
                    <LaptopScreenPreview
                      project={item.project}
                      locale={locale}
                    />
                  ) : (
                    <LiveSiteLaptopPreview locale={locale} />
                  )}
                </div>
              ))}
              <div ref={glareRef} className="hd-glare" aria-hidden="true" />
              <div ref={flashRef} className="hd-flash" aria-hidden="true" />
            </div>

            <button
              type="button"
              className="hd-screen-hit"
              aria-label={
                pt
                  ? `Próximo projeto (${currentCase.title[locale]})`
                  : `Next project (${currentCase.title[locale]})`
              }
              onClick={stepNext}
            />
          </div>
        </div>

        {/* Viewport-pinned Paper & Minimal UI Layer */}
        <div className="hd-ui">
          {/* Centre logo visible in case mode */}
          <button
            type="button"
            className="hd-logo"
            aria-hidden={mode !== "case"}
            tabIndex={mode === "case" ? 0 : -1}
            onClick={() => goToStep(0)}
          >
            PAULO RAMOS
          </button>

          {/* Mobile-only Hero Clones */}
          <svg
            ref={mWmRef}
            className="hd-m-only hd-m-wm"
            viewBox="0 0 1440 240"
            preserveAspectRatio="none"
            aria-hidden="true"
            style={{ opacity: entered ? undefined : 0 }}
          >
            <defs>
              <linearGradient id="hd-m-wm-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#ffffff" stopOpacity="1" />
                <stop offset="0.5" stopColor="#f1f5f3" stopOpacity="0.9" />
                <stop offset="1" stopColor="#d7e6de" stopOpacity="0.3" />
              </linearGradient>
            </defs>
            <text
              x="10"
              y="210"
              textLength="1420"
              lengthAdjust="spacingAndGlyphs"
              fill="url(#hd-m-wm-grad)"
            >
              PAULO RAMOS
            </text>
          </svg>

          <div
            ref={mScriptRef}
            className="hd-m-only hd-m-script"
            aria-hidden="true"
            style={{ opacity: entered ? undefined : 0 }}
          >
            full-stack dev
          </div>

          <div
            ref={mBadgeRef}
            className="hd-m-only hd-m-badge"
            aria-hidden="true"
            style={{ opacity: entered ? undefined : 0 }}
          >
            <img
              src={withBasePath("/images/badge-holder.webp")}
              alt=""
              decoding="async"
              className="hd-m-strap"
            />
            <div className="hd-badge">
              <BadgeFace />
            </div>
          </div>

          {/* Scroll Hint */}
          <div
            ref={hintRef}
            className="hd-hint"
            style={{ opacity: entered ? undefined : 0 }}
          >
            <span className="hd-hint-line" aria-hidden="true" />
            <span>
              {pt ? "role para ver o código" : "scroll into the work"}
            </span>
          </div>

          {/* Punched Paper Ticket Card (Case Mode) */}
          <div
            ref={ticketRef}
            className="hd-ticket"
            aria-hidden={mode !== "case"}
          >
            <span className="hd-hole tl" aria-hidden="true" />
            <span className="hd-hole tr" aria-hidden="true" />
            <span className="hd-hole bl" aria-hidden="true" />
            <span className="hd-hole br" aria-hidden="true" />
            <h2>{currentCase.ticketTitle}</h2>
            <div className="hd-ticket-rows">
              {currentCase.ticketRows.map((row) => (
                <div key={row}>{row}</div>
              ))}
            </div>
          </div>

          {/* Left Case Description + Links to Full Case Study & GitHub */}
          <div ref={descRef} className="hd-desc" aria-hidden={mode !== "case"}>
            <div className="k">{currentCase.keyLabel}</div>
            <p>{`— ${currentCase.desc[locale]}`}</p>
            <div className="num">{counterLabel}</div>
            <div className="hd-desc-actions">
              {currentCase.liveUrl ? (
                <a
                  href={currentCase.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  tabIndex={mode === "case" ? 0 : -1}
                  className="hd-case-link"
                >
                  <Icon name="globe" className="size-3.5" />
                  {pt ? "Visitar site" : "Live site"}
                  <Icon name="arrowUpRight" className="size-3.5" />
                </a>
              ) : null}
              <a
                href={withBasePath(currentCase.casePath[locale])}
                tabIndex={mode === "case" ? 0 : -1}
                className={cn("hd-case-link", currentCase.liveUrl && "ghost")}
              >
                {pt ? "Estudo de caso" : "Case study"}
                <Icon name="arrowUpRight" className="size-3.5" />
              </a>
              {currentCase.repository ? (
                <a
                  href={currentCase.repository}
                  target="_blank"
                  rel="noopener noreferrer"
                  tabIndex={mode === "case" ? 0 : -1}
                  className="hd-case-link ghost"
                >
                  <Icon name="github" className="size-3.5" />
                  GitHub
                </a>
              ) : null}
            </div>
          </div>

          {/* Round Prev / Next Case Buttons */}
          <button
            type="button"
            className={cn("hd-nav-case prev", activeIndex === 0 && "dim")}
            aria-hidden={mode !== "case"}
            tabIndex={mode === "case" ? 0 : -1}
            onClick={stepPrev}
          >
            <span className="c" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M19 12H5M11 6l-6 6 6 6" />
              </svg>
            </span>
            <span>
              {pt ? (
                <>
                  case <br />
                  anterior
                </>
              ) : (
                <>
                  previous <br />
                  case
                </>
              )}
            </span>
          </button>

          <button
            type="button"
            className="hd-nav-case next"
            aria-hidden={mode !== "case"}
            tabIndex={mode === "case" ? 0 : -1}
            onClick={stepNext}
          >
            <span className="c" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </span>
            <span>
              {pt ? (
                <>
                  próximo <br />
                  case
                </>
              ) : (
                <>
                  next <br />
                  case
                </>
              )}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
