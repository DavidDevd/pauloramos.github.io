import {
  LABEL_SIZE,
  runCommand,
  type StackCommand,
  type StackReply,
  type StackRequest,
} from "@/components/three/stack-protocol";
import type {
  StackPointer,
  StackSceneSettings,
} from "@/components/three/stack-scene";
import type { StackLayer } from "@/domain";

type StackLabel = {
  readonly id: StackLayer;
  readonly label: string;
  readonly note: string;
};

type MountOptions = {
  readonly layers: readonly StackLabel[];
  readonly reducedMotion: boolean;
  readonly onReady: () => void;
  readonly onSelect: (index: number) => void;
};

export type StackHandle = {
  readonly select: (index: number) => void;
  readonly explode: (amount: number) => void;
  readonly setVisible: (visible: boolean) => void;
  readonly dispose: () => void;
};

type Runner = {
  readonly send: (command: StackCommand) => void;
  readonly stop: () => void;
};

const DARK_SLABS: ReadonlySet<StackLayer> = new Set([
  "ci_cd",
  "observability",
  "security",
]);

/** Letters are drawn here because only the page has the site's fonts. */
async function drawLabel({ id, label, note }: StackLabel, font: string) {
  const canvas = document.createElement("canvas");
  canvas.width = LABEL_SIZE.width;
  canvas.height = LABEL_SIZE.height;
  // Kept in memory: copying it back from the GPU stalls the page.
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (ctx) {
    ctx.translate(0, LABEL_SIZE.height);
    ctx.scale(1, -1);
    ctx.fillStyle = DARK_SLABS.has(id) ? "#ffffff" : "#0d0f0e";
    ctx.textBaseline = "middle";
    ctx.font = `800 84px ${font}`;
    ctx.fillText(label, 26, 70);
    ctx.textAlign = "right";
    ctx.font = `600 54px ${font}`;
    ctx.fillText(note, LABEL_SIZE.width - 26, 71);
  }
  return createImageBitmap(canvas, { premultiplyAlpha: "none" });
}

/**
 * Puts the 3D stack inside `holder`. It runs in a worker where the browser
 * allows it, on the page otherwise, and not at all without WebGL.
 */
export function mountStack(
  holder: HTMLElement,
  { layers, reducedMotion, onReady, onSelect }: MountOptions,
): StackHandle {
  let canvas: HTMLCanvasElement | null = null;
  let runner: Runner | null = null;
  let disposed = false;
  let pressed: number | null = null;
  /** Latest value of each command, for a scene that starts or restarts. */
  const latest = new Map<StackCommand["call"], StackCommand>();

  const send = (command: StackCommand) => {
    if (command.call !== "pointer") {
      const previous = latest.get(command.call);
      if (previous?.value === command.value) return;
      latest.set(command.call, command);
    }
    runner?.send(command);
  };

  const observer = new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect;
    send({
      call: "resize",
      value: { width: Math.round(width), height: Math.round(height) },
    });
  });

  const forward = (kind: StackPointer["kind"]) => (event: PointerEvent) => {
    if (!canvas) return;
    if (kind === "down") {
      if (event.button !== 0 || pressed !== null) return;
      pressed = event.pointerId;
      canvas.setPointerCapture(event.pointerId);
    } else if (pressed === null) {
      // Only a mouse can hover, and nothing can be released before a press.
      if (kind !== "move" || event.pointerType !== "mouse") return;
    } else if (event.pointerId !== pressed) {
      return;
    } else if (kind !== "move") {
      pressed = null;
    }
    const box = canvas.getBoundingClientRect();
    send({
      call: "pointer",
      value: {
        kind,
        x: ((event.clientX - box.left) / box.width) * 2 - 1,
        y: -((event.clientY - box.top) / box.height) * 2 + 1,
        px: event.clientX,
        time: event.timeStamp,
      },
    });
  };

  const addCanvas = () => {
    canvas?.remove();
    observer.disconnect();
    canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.addEventListener("pointerdown", forward("down"));
    canvas.addEventListener("pointermove", forward("move"));
    canvas.addEventListener("pointerup", forward("up"));
    canvas.addEventListener("pointercancel", forward("cancel"));
    holder.prepend(canvas);
    observer.observe(canvas);
    return canvas;
  };

  const attach = (next: Runner) => {
    runner = next;
    latest.forEach((command) => next.send(command));
  };
  const setCursor = (cursor: string) => {
    if (canvas) canvas.style.cursor = cursor;
  };

  const runOnPage = async (settings: StackSceneSettings) => {
    const { createStackScene } = await import("@/components/three/stack-scene");
    if (disposed) return;
    const target = addCanvas();
    const scene = createStackScene(target, settings, {
      onReady,
      onSelect,
      onCursor: setCursor,
    });
    if (!scene) {
      target.remove();
      return;
    }
    attach({
      send: (command) => runCommand(scene, command),
      stop: scene.dispose,
    });
  };

  const runInWorker = (settings: StackSceneSettings) => {
    const worker = new Worker(new URL("./stack-worker.ts", import.meta.url));
    const giveUp = () => {
      worker.terminate();
      runner = null;
      if (!disposed) void runOnPage(settings);
    };
    worker.onerror = giveUp;
    worker.onmessage = ({ data }: MessageEvent<StackReply>) => {
      if (data.event === "ready") onReady();
      else if (data.event === "select") onSelect(data.value);
      else if (data.event === "cursor") setCursor(data.value);
      else giveUp();
    };
    const surface = addCanvas().transferControlToOffscreen();
    const start: StackRequest = { call: "start", canvas: surface, settings };
    // The labels are copied, not transferred: a restart on the page needs them.
    worker.postMessage(start, [surface]);
    attach({
      send: (command) => worker.postMessage(command),
      stop: () => worker.terminate(),
    });
  };

  const start = async () => {
    const font = getComputedStyle(document.body).fontFamily;
    await document.fonts.load(`800 84px ${font}`).catch(() => []);
    const settings: StackSceneSettings = {
      layers: layers.map((layer) => layer.id),
      labels: await Promise.all(layers.map((layer) => drawLabel(layer, font))),
      reducedMotion,
      pixelRatio: window.devicePixelRatio || 1,
    };
    if (disposed) return;
    const canUseWorker =
      typeof Worker !== "undefined" &&
      "transferControlToOffscreen" in HTMLCanvasElement.prototype;
    if (canUseWorker) runInWorker(settings);
    else await runOnPage(settings);
  };
  void start();

  return {
    select: (value) => send({ call: "select", value }),
    explode: (value) => send({ call: "explode", value }),
    setVisible: (value) => send({ call: "setVisible", value }),
    dispose: () => {
      disposed = true;
      observer.disconnect();
      runner?.stop();
      runner = null;
      canvas?.remove();
    },
  };
}
