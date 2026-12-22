"use client";
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";

import { CopyEmail } from "@/components/home/copy-email";
import { DeployRecord } from "@/components/home/deploy-record";
import {
  LaptopScreenPreview,
  LiveSiteLaptopPreview,
} from "@/components/home/laptop-screen-preview";
import { Tenure } from "@/components/home/tenure";
import { Icon } from "@/components/icons/icon";
import { homeCopy } from "@/data/copy";
import { education, experience, profile } from "@/data/profile";
import { vdsTelecomCase } from "@/data/production-cases";
import { projectsCatalog } from "@/data/projects";
import { localeOptions, localizePathname, withBasePath } from "@/i18n/config";
import type { BuildInfo } from "@/lib/build-info";
import { formatYearMonth, monthsSince } from "@/lib/tenure";
import { cn } from "@/lib/utils";
import type { Locale } from "@/types";

const CF =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/";
const HX = (url: string, width = 2048) =>
  `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(url)}&w=${width}&q=85`;

const ASSETS = {
  plate: "/images/hero-paulo-plate.webp",
  cut: "/images/hero-paulo-cut.webp",
  badgePhoto: "/images/paulo-badge-photo.webp",
  casePlate: HX(
    CF + "hf_20261111_001031_4a7c3fd9-2168-4219-9736-096a17bbb0e2.png",
  ),
  badge: HX(
    CF + "hf_20261111_001143_65c037e6-0768-4b12-9f17-17be132ce16b.png",
    1200,
  ),
} as const;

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
type ModalKind = "bio" | "contact" | null;

type LaptopDiveProps = {
  locale: Locale;
  build: BuildInfo;
};

const EASE_OUT = "cubic-bezier(.2,.8,.2,1)";
const EASE_IN = "cubic-bezier(.5,0,.75,0)";
const EASE_GLIDE = "cubic-bezier(.65,0,.35,1)";

export function LaptopDive({ locale, build }: LaptopDiveProps) {
  const pathname = usePathname() ?? "/";
  const pt = locale === "pt-BR";
  const copy = homeCopy[locale];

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
  const [modal, setModal] = useState<ModalKind>(null);
  const [entered, setEntered] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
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
  const tagRefs = useRef<(HTMLElement | null)[]>([]);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);

  const modeRef = useRef<Mode>("hero");
  const busyRef = useRef(false);
  const indexRef = useRef(0);
  const modalRef = useRef<ModalKind>(null);
  const enteredRef = useRef(false);
  const swayAnimRef = useRef<Animation | null>(null);
  const mSwayAnimRef = useRef<Animation | null>(null);
  const wheelLockRef = useRef(0);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  modeRef.current = mode;
  busyRef.current = busy;
  indexRef.current = activeIndex;
  modalRef.current = modal;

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
    const W = window.innerWidth;
    const H = window.innerHeight;
    const mobile = W <= 820;
    const u = mobile ? W / 430 : Math.min(W / 1440, H / 900);
    document.documentElement.style.setProperty("--n", `${u}px`);

    if (mobile) {
      const ticketH = ticketRef.current?.offsetHeight || 156;
      const descH = descRef.current?.offsetHeight || 86;
      document.documentElement.style.setProperty("--th", `${ticketH}px`);
      if (mBadgeRef.current) {
        document.documentElement.style.setProperty(
          "--mbs",
          String(mBadgeRef.current.offsetWidth / 582),
        );
      }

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

  const stopSway = useCallback(() => {
    swayAnimRef.current?.cancel();
    swayAnimRef.current = null;
    mSwayAnimRef.current?.cancel();
    mSwayAnimRef.current = null;
  }, []);

  const startSway = useCallback(() => {
    if (isReducedMotion()) return;
    stopSway();
    if (badgeRef.current) {
      swayAnimRef.current = badgeRef.current.animate(
        [{ transform: "rotate(-1.1deg)" }, { transform: "rotate(1.1deg)" }],
        {
          duration: 3200,
          iterations: Infinity,
          direction: "alternate",
          easing: "ease-in-out",
        },
      );
    }
    if (mBadgeRef.current) {
      mSwayAnimRef.current = mBadgeRef.current.animate(
        [{ transform: "rotate(-1.1deg)" }, { transform: "rotate(1.1deg)" }],
        {
          duration: 3200,
          iterations: Infinity,
          direction: "alternate",
          easing: "ease-in-out",
        },
      );
    }
  }, [isReducedMotion, stopSway]);

  const onBadgeHover = useCallback(() => {
    if (modeRef.current !== "hero" || busyRef.current || isReducedMotion()) {
      return;
    }
    badgeRef.current?.animate(
      [
        { transform: "rotate(0deg)" },
        { transform: "rotate(-6deg)", offset: 0.25 },
        { transform: "rotate(4deg)", offset: 0.55 },
        { transform: "rotate(-2deg)", offset: 0.8 },
        { transform: "rotate(0deg)" },
      ],
      {
        duration: 1400,
        easing: "ease-out",
        composite: "add",
      },
    );
  }, [isReducedMotion]);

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

  const toCase = useCallback(async () => {
    if (busyRef.current || modeRef.current === "case" || modalRef.current) {
      return;
    }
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
      [...heroEls.wms, ...heroEls.scripts, ...heroEls.badges].forEach((el) => {
        (el as HTMLElement).style.opacity = "0";
      });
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
      arriveCase(0);
      return;
    }

    // Cinematic GPU laptop dive: camera pushes directly into Paulo's silver laptop
    // while the straight-on studio laptop glides forward with 3D perspective focus.
    document.documentElement.style.setProperty("--glide", "1.15s");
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
    arriveCase(0);
  }, [arriveCase, isReducedMotion, place, stopSway]);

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

    document.documentElement.style.setProperty("--glide", "0.9s");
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
  }, [caseOut, isReducedMotion, place, startSway]);

  const swapTo = useCallback(
    async (nextIdx: number) => {
      if (busyRef.current || modeRef.current !== "case") return;
      setBusy(true);
      busyRef.current = true;

      const rm = isReducedMotion();
      const prevIdx = indexRef.current;
      const oldSlide = slideRefs.current[prevIdx];
      const newSlide = slideRefs.current[nextIdx];

      const tasks: Promise<unknown>[] = [caseOut()];
      if (oldSlide) {
        if (rm) {
          oldSlide.style.opacity = "0";
        } else {
          tasks.push(
            oldSlide
              .animate([{ opacity: 1 }, { opacity: 0 }], {
                duration: 350,
                easing: EASE_IN,
                fill: "forwards",
              })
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
              { opacity: 0, transform: "scale(1.04)" },
              { opacity: 1, transform: "scale(1)" },
            ],
            { duration: 500, easing: EASE_OUT, fill: "both" },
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

  const stepNext = useCallback(() => {
    if (busyRef.current || modalRef.current) return;
    if (modeRef.current === "hero") {
      void toCase();
      return;
    }
    const next = (indexRef.current + 1) % cases.length;
    void swapTo(next);
  }, [cases.length, swapTo, toCase]);

  const stepPrev = useCallback(() => {
    if (busyRef.current || modalRef.current) return;
    if (modeRef.current !== "case") return;
    if (indexRef.current === 0) {
      void toHero();
      return;
    }
    void swapTo(indexRef.current - 1);
  }, [swapTo, toHero]);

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

      const rm = isReducedMotion();
      if (rm) return;

      tagRefs.current.forEach((el, i) => {
        el?.animate(
          [
            { opacity: 0, transform: "translateY(-40px) rotate(-4deg)" },
            { opacity: 1, transform: "none" },
          ],
          {
            duration: 700,
            delay: 120 + i * 80,
            easing: "cubic-bezier(.3,1.5,.5,1)",
            fill: "both",
          },
        );
      });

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

  // Input capture: wheel, touch, keyboard
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (modalRef.current) return;
      e.preventDefault();
      if (busyRef.current) return;
      if (Math.abs(e.deltaY) < 18) return;
      const now = Date.now();
      if (now < wheelLockRef.current) return;
      wheelLockRef.current = now + 900;
      if (e.deltaY > 0) stepNext();
      else stepPrev();
    };

    const onTouchStart = (e: TouchEvent) => {
      if (modalRef.current || e.touches.length !== 1) return;
      touchStartRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
      };
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (modalRef.current || !touchStartRef.current) return;
      const start = touchStartRef.current;
      touchStartRef.current = null;
      const touch = e.changedTouches[0];
      if (!touch) return;
      const dx = touch.clientX - start.x;
      const dy = touch.clientY - start.y;
      if (Math.abs(dy) >= 40 && Math.abs(dy) >= Math.abs(dx)) {
        if (dy < 0) stepNext();
        else stepPrev();
      } else if (Math.abs(dx) >= 40 && modeRef.current === "case") {
        if (dx < 0) stepNext();
        else stepPrev();
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && modalRef.current) {
        setModal(null);
        return;
      }
      if (modalRef.current) return;
      if (
        e.key === "ArrowDown" ||
        e.key === "PageDown" ||
        e.key === " " ||
        (e.key === "ArrowRight" && modeRef.current === "case")
      ) {
        e.preventDefault();
        stepNext();
      } else if (
        e.key === "ArrowUp" ||
        e.key === "PageUp" ||
        (e.key === "ArrowLeft" && modeRef.current === "case")
      ) {
        e.preventDefault();
        stepPrev();
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [stepNext, stepPrev]);

  const currentCase = cases[activeIndex];
  const counterLabel = `${String(activeIndex + 1).padStart(2, "0")} / ${String(cases.length).padStart(2, "0")}`;
  const builtAt = new Date(build.builtAt);

  const badgeCardContent = (
    <>
      <img src={ASSETS.badge} alt="" decoding="async" />
      <div className="hd-badge-card">
        <h4>
          DEV
          <br />
          CARD
        </h4>
        <span className="yr">2026</span>
        <div className="role">FULLSTACK // CLOUD &amp; AI</div>
        <div
          className="ph"
          style={{
            backgroundImage: `url("${withBasePath(ASSETS.badgePhoto)}")`,
          }}
          aria-hidden="true"
        />
        <div className="row">
          <span>NAME</span>
          <b>PAULO RAMOS</b>
        </div>
        <div className="row">
          <span>FOCUS</span>
          <b>FULLSTACK DEV</b>
        </div>
        <div className="row">
          <span>GH</span>
          <b>@DAVIDDEVD</b>
        </div>
        <div className="row">
          <span>EMAIL</span>
          <b>DAVIFD642@GMAIL.COM</b>
        </div>
      </div>
    </>
  );

  return (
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
          alt={
            pt
              ? "Paulo Ramos em estúdio verde esmeralda segurando laptop prateado"
              : "Paulo Ramos in a deep emerald studio holding a silver laptop"
          }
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
          alt=""
          aria-hidden="true"
          className="hd-cut"
          decoding="async"
        />

        <div
          ref={badgeRef}
          className="hd-badge"
          style={{ opacity: entered ? undefined : 0 }}
        >
          {badgeCardContent}
          <div className="hit" onPointerEnter={onBadgeHover} />
        </div>

        <div
          ref={scriptRef}
          className="hd-script"
          aria-hidden="true"
          style={{ opacity: entered ? undefined : 0 }}
        >
          full-stack dev
        </div>

        <img
          ref={casePlateRef}
          src={ASSETS.casePlate}
          alt=""
          aria-hidden="true"
          className="hd-caseplate hd-masked"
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
                <LaptopScreenPreview project={item.project} locale={locale} />
              ) : (
                <LiveSiteLaptopPreview locale={locale} />
              )}
            </div>
          ))}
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

      {/* Viewport-pinned Paper & Minimal UI Layer */}
      <div className="hd-ui">
        <button
          ref={(el) => {
            tagRefs.current[0] = el;
          }}
          type="button"
          className="hd-tag hd-t1"
          style={{ opacity: entered ? undefined : 0 }}
          onClick={() => {
            setModal(null);
            void toHero();
          }}
        >
          {pt ? "meu estúdio" : "my studio"}
        </button>

        <button
          ref={(el) => {
            tagRefs.current[1] = el;
          }}
          type="button"
          className="hd-tag hd-t2"
          style={{ opacity: entered ? undefined : 0 }}
          onClick={() => {
            setModal(null);
            void toCase();
          }}
        >
          {pt ? "projetos" : "portfolio"}
        </button>

        <a
          ref={(el) => {
            tagRefs.current[2] = el;
          }}
          href="#stack"
          className="hd-tag hd-t3"
          style={{ opacity: entered ? undefined : 0 }}
          onClick={(e) => {
            e.preventDefault();
            setModal("bio");
          }}
        >
          stack &amp; bio
        </a>

        <a
          ref={(el) => {
            tagRefs.current[3] = el;
          }}
          href="#contact"
          className="hd-tag hd-t4"
          style={{ opacity: entered ? undefined : 0 }}
          onClick={(e) => {
            e.preventDefault();
            setModal("contact");
          }}
        >
          {pt ? "falar sobre projeto" : "discuss a project"}
        </a>

        {/* Centre logo visible in case mode */}
        <button
          type="button"
          className="hd-logo"
          aria-hidden={mode !== "case"}
          tabIndex={mode === "case" ? 0 : -1}
          onClick={() => void toHero()}
        >
          PAULO RAMOS
        </button>

        {/* Bilingual Switcher (PT | EN) */}
        <div
          role="group"
          aria-label={pt ? "Selecionar idioma" : "Select language"}
          className="hd-lang"
        >
          {localeOptions.map((option) => {
            const isCurrent = option.locale === locale;
            return (
              <a
                key={option.locale}
                href={localizePathname(pathname, option.locale)}
                hrefLang={option.locale}
                lang={option.locale}
                aria-label={`${option.shortLabel}: ${option.ariaLabel}`}
                aria-current={isCurrent ? "page" : undefined}
              >
                {option.shortLabel}
              </a>
            );
          })}
        </div>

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
          <div className="hd-badge">{badgeCardContent}</div>
        </div>

        {/* Scroll Hint */}
        <div
          ref={hintRef}
          className="hd-hint"
          style={{ opacity: entered ? undefined : 0 }}
        >
          <span className="hd-hint-line" aria-hidden="true" />
          <span>{pt ? "role para ver o código" : "scroll into the work"}</span>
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

      {/* Accessible Fullstack Stack & Bio Sheet */}
      {modal === "bio" ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-bio-title"
          className="fixed inset-0 z-40 flex items-center justify-center bg-[#061810]/80 p-4 backdrop-blur-md"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModal(null);
          }}
        >
          <div className="max-h-[88dvh] w-full max-w-4xl overflow-y-auto rounded-md border border-line-strong bg-bg p-6 shadow-2xl sm:p-8">
            <div className="flex items-start justify-between gap-4 border-b border-line pb-5">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.14em] text-signal">
                  PAULO RAMOS // FULLSTACK · DEVOPS · AI
                </p>
                <h2
                  id="modal-bio-title"
                  className="mt-1 font-anton text-3xl tracking-tight text-white sm:text-4xl"
                >
                  {pt ? "ENGENHARIA & STACK" : "ENGINEERING & STACK"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setModal(null)}
                aria-label={pt ? "Fechar janela" : "Close modal"}
                className="inline-flex size-10 items-center justify-center rounded-md border border-line-strong bg-surface text-fg hover:border-white hover:bg-raised"
              >
                <Icon name="x" className="size-5" />
              </button>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {copy.pillars.items.map((pillar) => (
                <div
                  key={pillar.title}
                  className="rounded-md border border-line bg-surface/90 p-4"
                >
                  <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-signal">
                    {`${pillar.code} // ${pillar.badge}`}
                  </p>
                  <h3 className="mt-2 text-lg font-bold text-white">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {pillar.description}
                  </p>
                  <ul className="mt-3 flex flex-wrap gap-1.5">
                    {pillar.stack.map((tech) => (
                      <li
                        key={tech}
                        className="rounded border border-line-strong bg-bg px-2 py-0.5 font-mono text-[11px] text-fg"
                      >
                        {tech}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="mt-6 grid gap-5 md:grid-cols-2">
              <div className="rounded-md border border-line bg-surface/80 p-5">
                <h3 className="font-mono text-xs uppercase tracking-[0.12em] text-signal">
                  {copy.journey.experienceTitle}
                </h3>
                {experience.map((job) => (
                  <div key={job.company} className="mt-3">
                    <p className="text-lg font-bold text-white">
                      {job.company} · {job.role[locale]}
                    </p>
                    <p className="font-mono text-xs text-muted">
                      {copy.journey.since} {formatYearMonth(job.start)} (
                      <Tenure
                        start={job.start}
                        locale={locale}
                        initialMonths={monthsSince(job.start, builtAt)}
                      />
                      )
                    </p>
                    <p className="mt-2 text-sm text-muted">
                      {job.summary[locale]}
                    </p>
                  </div>
                ))}

                <h3 className="mt-5 font-mono text-xs uppercase tracking-[0.12em] text-signal">
                  {copy.journey.educationTitle}
                </h3>
                <ul className="mt-2 space-y-2 text-sm">
                  {education.map((item) => (
                    <li key={item.institution}>
                      <span className="font-semibold text-white">
                        {item.title[locale]}
                      </span>{" "}
                      <span className="text-muted">
                        ({item.institution} · {item.status[locale]})
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <DeployRecord
                build={build}
                copy={copy.hero.record}
                locale={locale}
              />
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
              <p className="max-w-xl text-xs text-muted">
                {copy.journey.transparency}
              </p>
              <a
                href={withBasePath(profile.resume[locale])}
                className="inline-flex h-10 items-center gap-2 rounded-sm bg-white px-4 text-sm font-bold text-[#0d0f0e] shadow-gp-signal hover:bg-[#cfeee0]"
              >
                <Icon name="download" className="size-4" />
                {copy.hero.resumeCta}
              </a>
            </div>
          </div>
        </div>
      ) : null}

      {/* Accessible Contact Paper Card Modal */}
      {modal === "contact" ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-contact-title"
          className="fixed inset-0 z-40 flex items-center justify-center bg-[#061810]/80 p-4 backdrop-blur-md"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModal(null);
          }}
        >
          <div className="relative w-full max-w-xl rounded-sm bg-white p-7 text-[#0d0f0e] shadow-2xl sm:p-9">
            <span
              className="absolute left-3 top-3 size-4 rounded-full bg-[#11402c] shadow-inner"
              aria-hidden="true"
            />
            <span
              className="absolute right-3 top-3 size-4 rounded-full bg-[#11402c] shadow-inner"
              aria-hidden="true"
            />
            <span
              className="absolute bottom-3 left-3 size-4 rounded-full bg-[#11402c] shadow-inner"
              aria-hidden="true"
            />
            <span
              className="absolute bottom-3 right-3 size-4 rounded-full bg-[#11402c] shadow-inner"
              aria-hidden="true"
            />

            <div className="flex items-start justify-between gap-4 border-b border-dotted border-[#2a2a2a] pb-4">
              <div>
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#11402c]">
                  {copy.contact.availability}
                </p>
                <h2
                  id="modal-contact-title"
                  className="mt-1 font-anton text-4xl leading-none tracking-tight text-[#0d0f0e]"
                >
                  {pt ? "VAMOS CONVERSAR" : "DISCUSS A PROJECT"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setModal(null)}
                aria-label={pt ? "Fechar janela" : "Close modal"}
                className="inline-flex size-9 items-center justify-center rounded-sm border border-[#0d0f0e]/20 text-[#0d0f0e] hover:bg-[#cfeee0]"
              >
                <Icon name="x" className="size-4" />
              </button>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#25312c]">
              {copy.contact.text}
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-sm border border-[#11402c]/20 bg-[#f2f8f5] p-4">
              <div className="min-w-0">
                <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#11402c]">
                  {copy.contact.email}
                </p>
                <a
                  href={`mailto:${profile.email}`}
                  className="break-all text-lg font-bold text-[#0d0f0e] underline decoration-[#11402c]/40 underline-offset-4 hover:decoration-[#11402c]"
                >
                  {profile.email}
                </a>
              </div>
              <CopyEmail
                email={profile.email}
                labels={{
                  copy: copy.contact.copy,
                  copied: copy.contact.copied,
                  copyFailed: copy.contact.copyFailed,
                }}
              />
            </div>

            <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
              <a
                href={profile.github}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-sm border border-[#0d0f0e]/15 px-3.5 py-2.5 text-sm font-semibold hover:bg-[#cfeee0]"
              >
                <span className="inline-flex items-center gap-2">
                  <Icon name="github" className="size-4" />
                  GitHub · {profile.githubHandle}
                </span>
                <Icon name="arrowUpRight" className="size-4" />
              </a>
              <a
                href={profile.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-sm border border-[#0d0f0e]/15 px-3.5 py-2.5 text-sm font-semibold hover:bg-[#cfeee0]"
              >
                <span className="inline-flex items-center gap-2">
                  <Icon name="linkedin" className="size-4" />
                  LinkedIn
                </span>
                <Icon name="arrowUpRight" className="size-4" />
              </a>
              <a
                href={profile.whatsapp.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-sm border border-[#0d0f0e]/15 px-3.5 py-2.5 text-sm font-semibold hover:bg-[#cfeee0]"
              >
                <span className="inline-flex items-center gap-2">
                  <Icon name="message" className="size-4" />
                  {profile.whatsapp.display}
                </span>
                <Icon name="arrowUpRight" className="size-4" />
              </a>
              <a
                href={withBasePath(profile.resume[locale])}
                className="flex items-center justify-between rounded-sm bg-[#0b2f20] px-3.5 py-2.5 text-sm font-semibold text-white hover:bg-[#1a5a40]"
              >
                <span className="inline-flex items-center gap-2">
                  <Icon name="download" className="size-4" />
                  {copy.contact.resume} ({copy.contact.resumeFile})
                </span>
                <Icon name="arrowUpRight" className="size-4" />
              </a>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
