"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState, type PointerEvent } from "react";

import { profile } from "@/data/profile";
import { withBasePath } from "@/i18n/config";
import { frameDelta } from "@/lib/frame-delta";
import type { Locale } from "@/types";

const PIVOT_X = 288;
/** The card is seen straight on, not from up at the strap. */
const EYE_LEVEL = 618;
const GRAVITY = 46;
const SWING_DAMPING = 1.9;
const YAW_STIFFNESS = 30;
const YAW_DAMPING = 5.4;
const MAX_SWING = 1.05;

const backCopy: Record<Locale, { flip: string; status: string; base: string }> =
  {
    "pt-BR": {
      flip: "Virar o crachá",
      status: "Aberto a vagas remotas e híbridas",
      base: "BASE",
    },
    "en-US": {
      flip: "Flip the badge",
      status: "Open to remote and hybrid roles",
      base: "BASED IN",
    },
  };

function CardFront() {
  return (
    <div className="hd-badge-card">
      <p className="hd-badge-title">
        DEV
        <br />
        CARD
      </p>
      <span className="yr">2026</span>
      <div className="role">FULLSTACK // CLOUD &amp; AI</div>
      <div
        className="ph"
        style={{
          backgroundImage: `url("${withBasePath("/images/paulo-badge-photo.webp")}")`,
        }}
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
  );
}

function CardBack({ locale }: { locale: Locale }) {
  const copy = backCopy[locale];
  return (
    <div className="hd-badge-card is-back">
      <p className="hd-badge-hello">{locale === "pt-BR" ? "oi!" : "hi!"}</p>
      <p className="hd-badge-status">{copy.status}</p>
      <div className="row">
        <span>{copy.base}</span>
        <b>{profile.location.display[locale]}</b>
      </div>
      <div className="row">
        <span>TZ</span>
        <b>{profile.location.timeZone}</b>
      </div>
      <div className="row">
        <span>TEL</span>
        <b>{profile.whatsapp.display}</b>
      </div>
    </div>
  );
}

/** Static badge used by the small-screen hero. */
export function BadgeFace() {
  return (
    <>
      <img
        src={withBasePath("/images/badge-holder.webp")}
        alt=""
        decoding="async"
      />
      <CardFront />
    </>
  );
}

/**
 * The lanyard badge as a damped pendulum. Drag it, throw it sideways to make
 * it spin, or press it to read the back. The simulation sleeps when at rest.
 */
export function DevBadge({ locale }: { locale: Locale }) {
  const rigRef = useRef<HTMLDivElement>(null);
  const [flipped, setFlipped] = useState(false);
  const sim = useRef({
    swing: 0,
    swingV: 0,
    yaw: 0,
    yawV: 0,
    yawTarget: 0,
    frame: 0,
    last: 0,
    reduced: false,
  });
  const drag = useRef<{
    id: number;
    scale: number;
    pivotX: number;
    pivotY: number;
    grab: number;
    startX: number;
    moved: boolean;
    lastX: number;
    lastT: number;
    velocity: number;
  } | null>(null);
  /** A drag ends with a click event that must not flip the badge. */
  const suppressClick = useRef(false);

  useEffect(() => {
    const state = sim.current;
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      state.reduced = query.matches;
    };
    update();
    query.addEventListener("change", update);
    return () => {
      query.removeEventListener("change", update);
      cancelAnimationFrame(state.frame);
      state.frame = 0;
    };
  }, []);

  const paint = () => {
    const { swing, yaw } = sim.current;
    const rig = rigRef.current;
    if (!rig) return;
    // Hanging still and facing forward it is a flat picture again: the 3D
    // layers are expensive to composite on machines without a GPU.
    const live = swing !== 0 || yaw % 360 !== 0;
    rig.toggleAttribute("data-live", live);
    rig.style.transform = live
      ? `translateY(${EYE_LEVEL}px) perspective(1500px) translateY(${-EYE_LEVEL}px) rotateZ(${swing}rad) rotateY(${yaw}deg)`
      : "";
  };

  const tick = (now: number) => {
    const s = sim.current;
    const dt = frameDelta(now, s.last, 0.032);
    s.last = now;

    if (!drag.current) {
      s.swingV +=
        (-GRAVITY * Math.sin(s.swing) - SWING_DAMPING * s.swingV) * dt;
      s.swing += s.swingV * dt;
    }
    s.yawV +=
      ((s.yawTarget - s.yaw) * YAW_STIFFNESS - YAW_DAMPING * s.yawV) * dt;
    s.yaw += s.yawV * dt;
    paint();

    const resting =
      !drag.current &&
      Math.abs(s.swing) < 0.0008 &&
      Math.abs(s.swingV) < 0.004 &&
      Math.abs(s.yaw - s.yawTarget) < 0.05 &&
      Math.abs(s.yawV) < 0.3;
    if (resting) {
      s.swing = 0;
      s.swingV = 0;
      s.yaw = s.yawTarget;
      s.yawV = 0;
      paint();
      s.frame = 0;
      return;
    }
    s.frame = requestAnimationFrame(tick);
  };

  const wake = () => {
    const s = sim.current;
    if (s.frame) return;
    s.last = performance.now();
    s.frame = requestAnimationFrame(tick);
  };

  /** Settles on the face closest to where the badge is heading. */
  const settleYaw = (target: number) => {
    const s = sim.current;
    s.yawTarget = Math.round(target / 180) * 180;
    setFlipped(Math.abs(s.yawTarget / 180) % 2 === 1);
    if (s.reduced) {
      s.yaw = s.yawTarget;
      paint();
      return;
    }
    wake();
  };

  const onPointerEnter = (event: PointerEvent) => {
    const s = sim.current;
    if (s.reduced || drag.current || event.pointerType !== "mouse") return;
    s.swingV += event.movementX >= 0 ? -0.7 : 0.7;
    wake();
  };

  const angleAt = (x: number, y: number, pivotX: number, pivotY: number) =>
    Math.atan2(pivotX - x, Math.max(40, y - pivotY));

  const onPointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0) return;
    suppressClick.current = false;
    const holder = rigRef.current?.parentElement;
    if (!holder) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const box = holder.getBoundingClientRect();
    const scale = box.width / holder.offsetWidth || 1;
    const pivotX = box.left + PIVOT_X * scale;
    const pivotY = box.top;
    drag.current = {
      id: event.pointerId,
      scale,
      pivotX,
      pivotY,
      grab:
        angleAt(event.clientX, event.clientY, pivotX, pivotY) -
        sim.current.swing,
      startX: event.clientX,
      moved: false,
      lastX: event.clientX,
      lastT: event.timeStamp,
      velocity: 0,
    };
  };

  const onPointerMove = (event: PointerEvent) => {
    const d = drag.current;
    const s = sim.current;
    if (!d || d.id !== event.pointerId) return;
    if (Math.abs(event.clientX - d.startX) > 6) d.moved = true;
    if (!d.moved || s.reduced) return;

    const next =
      angleAt(event.clientX, event.clientY, d.pivotX, d.pivotY) - d.grab;
    s.swing = Math.max(-MAX_SWING, Math.min(MAX_SWING, next));
    const dt = Math.max(1, event.timeStamp - d.lastT);
    d.velocity = d.velocity * 0.6 + ((event.clientX - d.lastX) / dt) * 0.4;
    d.lastX = event.clientX;
    d.lastT = event.timeStamp;
    s.yawV += d.velocity * 26;
    wake();
  };

  const onPointerUp = (event: PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== event.pointerId) return;
    drag.current = null;
    const s = sim.current;
    if (!d.moved || s.reduced) return;
    const idle = event.timeStamp - d.lastT > 80;
    const velocity = idle ? 0 : d.velocity;
    s.swingV = Math.max(-9, Math.min(9, -velocity * 3.2));
    // A hard throw carries the card over one or more half turns.
    const turns =
      Math.abs(velocity) > 1.1 ? Math.min(3, Math.abs(velocity)) : 0;
    settleYaw(s.yawTarget + Math.sign(velocity) * Math.round(turns) * 180);
    wake();
  };

  return (
    <div ref={rigRef} className="hd-badge-rig">
      <img
        src={withBasePath("/images/badge-holder.webp")}
        alt=""
        decoding="async"
        draggable={false}
      />
      <div aria-hidden="true">
        <CardFront />
        <CardBack locale={locale} />
      </div>
      <button
        type="button"
        className="hit"
        aria-label={backCopy[locale].flip}
        aria-pressed={flipped}
        onPointerEnter={onPointerEnter}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={(event) => {
          suppressClick.current = drag.current?.moved ?? false;
          onPointerUp(event);
        }}
        onPointerCancel={onPointerUp}
        onClick={() => {
          if (suppressClick.current) {
            suppressClick.current = false;
            return;
          }
          settleYaw(sim.current.yawTarget + 180);
        }}
      />
    </div>
  );
}
