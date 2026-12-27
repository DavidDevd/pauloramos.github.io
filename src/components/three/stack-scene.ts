import {
  CanvasTexture,
  CylinderGeometry,
  DirectionalLight,
  Group,
  HemisphereLight,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  NeutralToneMapping,
  type Object3D,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  Raycaster,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  Texture,
  TorusGeometry,
  Vector2,
  WebGLRenderer,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

import { LABEL_SIZE } from "@/components/three/stack-protocol";
import type { StackLayer } from "@/domain";
import { frameDelta } from "@/lib/frame-delta";

/** The scene never touches the DOM, so it also runs inside a worker. */
export type StackSurface = HTMLCanvasElement | OffscreenCanvas;

export type StackPointer = {
  readonly kind: "down" | "move" | "up" | "cancel";
  /** Normalised device coordinates, -1 to 1. */
  readonly x: number;
  readonly y: number;
  /** Horizontal position in CSS pixels, for measuring drags. */
  readonly px: number;
  readonly time: number;
};

export type StackScene = {
  /** Opens the stack above a layer and brings it forward. */
  readonly select: (index: number) => void;
  /** 0 is a closed stack, 1 is fully separated. */
  readonly explode: (amount: number) => void;
  /** Stops drawing while the stack is off screen. */
  readonly setVisible: (visible: boolean) => void;
  readonly resize: (size: { width: number; height: number }) => void;
  readonly pointer: (pointer: StackPointer) => void;
  readonly dispose: () => void;
};

export type StackSceneSettings = {
  readonly layers: readonly StackLayer[];
  /** Edge lettering, drawn bottom-up because bitmaps cannot be flipped. */
  readonly labels: readonly ImageBitmap[];
  readonly reducedMotion: boolean;
  readonly pixelRatio: number;
};

export type StackSceneEvents = {
  readonly onReady: () => void;
  readonly onSelect: (index: number) => void;
  readonly onCursor: (cursor: "grab" | "grabbing" | "pointer") => void;
};

type Miniature = { group: Group; tick?: (time: number) => void };
type Paint = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

const WIDTH = 4.5;
const DEPTH = 3.1;
const HEIGHT = 0.4;
const PAPER = "#f7fbf9";
const MINT = "#cfeee0";
const EMERALD = "#1a5a40";
const DEEP = "#0b2f20";
const BURGUNDY = "#6d1a30"; // the tie in the portrait
const SILVER = "#c4ccc8"; // the laptop in the portrait

const SLABS: Record<StackLayer, string> = {
  frontend: PAPER,
  backend: MINT,
  infra: "#86cfae",
  ci_cd: "#2f8a63",
  observability: "#17553c",
  security: "#0d3524",
};

const plastic = (color: string, roughness = 0.42) =>
  new MeshStandardMaterial({ color, roughness, metalness: 0.02 });
const metal = (color = SILVER) =>
  new MeshStandardMaterial({ color, roughness: 0.32, metalness: 0.45 });

function block(
  w: number,
  h: number,
  d: number,
  material: MeshStandardMaterial,
  radius = 0.05,
) {
  const mesh = new Mesh(
    new RoundedBoxGeometry(w, h, d, 3, Math.min(radius, h / 2.1, w / 2.1)),
    material,
  );
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function createSurface(width: number, height: number): StackSurface {
  if (typeof OffscreenCanvas !== "undefined") {
    return new OffscreenCanvas(width, height);
  }
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function drawTexture(
  width: number,
  height: number,
  draw: (ctx: Paint) => void,
) {
  const canvas = createSurface(width, height);
  const ctx = canvas.getContext("2d") as Paint | null;
  if (ctx) draw(ctx);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** Two upright windows: a desktop page and its mobile version. */
function frontendMiniature(): Miniature {
  const group = new Group();
  const page = (w: number, h: number, mobile: boolean) => {
    const frame = block(w, h, 0.09, metal(), 0.045);
    const texture = drawTexture(640, Math.round((640 * h) / w), (ctx) => {
      const { width, height } = ctx.canvas;
      const sky = ctx.createLinearGradient(0, 0, 0, height);
      sky.addColorStop(0, "#0c3523");
      sky.addColorStop(1, "#9fd8bf");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = "#ffffff";
      const pad = width * 0.07;
      const top = mobile ? height * 0.1 : height * 0.14;
      ctx.fillRect(pad, pad * 0.6, width * 0.16, pad * 0.5);
      ctx.fillRect(
        width - pad - width * 0.12,
        pad * 0.6,
        width * 0.12,
        pad * 0.5,
      );
      ctx.globalAlpha = 0.92;
      ctx.fillRect(
        pad,
        top + pad,
        width * (mobile ? 0.8 : 0.56),
        width * 0.085,
      );
      ctx.fillRect(
        pad,
        top + pad * 2.6,
        width * (mobile ? 0.6 : 0.42),
        width * 0.085,
      );
      ctx.globalAlpha = 0.55;
      ctx.fillRect(pad, top + pad * 4.4, width * 0.5, width * 0.025);
      ctx.fillRect(pad, top + pad * 5.1, width * 0.42, width * 0.025);
      ctx.globalAlpha = 1;
      ctx.fillStyle = BURGUNDY;
      ctx.fillRect(pad, top + pad * 6.2, width * 0.24, width * 0.075);
    });
    const screen = new Mesh(
      new PlaneGeometry(w - 0.1, h - 0.1),
      new MeshBasicMaterial({ map: texture, toneMapped: false }),
    );
    screen.position.z = 0.047;
    frame.add(screen);
    return frame;
  };
  const desktop = page(1.95, 1.2, false);
  desktop.position.set(-0.55, 0.62, -0.2);
  desktop.rotation.x = -0.1;
  const phone = page(0.56, 1, true);
  phone.position.set(1.05, 0.52, 0.42);
  phone.rotation.set(-0.12, -0.28, 0);
  const foot = block(0.8, 0.05, 0.5, metal(), 0.02);
  foot.position.set(-0.55, 0.03, -0.24);
  group.add(desktop, phone, foot);
  return { group };
}

/** An API block between two databases. */
function backendMiniature(): Miniature {
  const group = new Group();
  const disk = new CylinderGeometry(0.38, 0.38, 0.13, 40);
  for (const x of [-1.4, 1.4]) {
    for (let i = 0; i < 3; i += 1) {
      const mesh = new Mesh(disk, plastic(i === 1 ? MINT : PAPER, 0.35));
      mesh.position.set(x, 0.08 + i * 0.15, 0);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
    }
  }
  const api = block(1.05, 0.42, 0.95, plastic(DEEP));
  api.position.y = 0.22;
  group.add(api);
  for (const x of [-0.78, 0.78]) {
    const wire = block(0.5, 0.05, 0.05, metal(), 0.02);
    wire.position.set(x, 0.2, 0);
    group.add(wire);
  }
  const packets = [-1, 1].map((side) => {
    const packet = new Mesh(
      new SphereGeometry(0.07, 20, 14),
      plastic(BURGUNDY),
    );
    packet.position.y = 0.26;
    group.add(packet);
    return { packet, side };
  });
  return {
    group,
    tick: (time) => {
      for (const { packet, side } of packets) {
        const wave = Math.sin(time * 1.5 + side) * 0.5 + 0.5;
        packet.position.x = side * MathUtils.lerp(0.58, 1.0, wave);
      }
    },
  };
}

/** Containers in a yard, one of them being scheduled. */
function infraMiniature(): Miniature {
  const group = new Group();
  const materials = [PAPER, EMERALD, SILVER, DEEP].map((color) =>
    plastic(color, 0.5),
  );
  let hoisted: Mesh | null = null;
  for (let x = 0; x < 4; x += 1) {
    for (let z = 0; z < 2; z += 1) {
      const box = block(
        0.72,
        0.3,
        0.52,
        materials[(x * 3 + z * 2) % materials.length],
        0.03,
      );
      box.position.set((x - 1.5) * 0.88, 0.16, (z - 0.5) * 0.78);
      group.add(box);
    }
  }
  hoisted = block(0.72, 0.3, 0.52, plastic(BURGUNDY, 0.5), 0.03);
  hoisted.position.set(0.44, 0.48, 0.39);
  group.add(hoisted);
  const lifted = hoisted;
  return {
    group,
    tick: (time) => {
      lifted.position.y = 0.48 + Math.max(0, Math.sin(time * 0.9)) * 0.14;
    },
  };
}

/** A build passing through four gates. */
function pipelineMiniature(): Miniature {
  const group = new Group();
  const track = block(3.7, 0.05, 0.3, metal(), 0.02);
  track.position.y = 0.03;
  group.add(track);
  const arch = new TorusGeometry(0.3, 0.05, 14, 36, Math.PI);
  const gates = [-1.2, -0.4, 0.4, 1.2].map((x) => {
    const material = plastic(PAPER, 0.35);
    const gate = new Mesh(arch, material);
    gate.position.set(x, 0.05, 0);
    gate.rotation.y = Math.PI / 2;
    gate.castShadow = true;
    group.add(gate);
    return { x, material };
  });
  const build = new Mesh(
    new SphereGeometry(0.13, 28, 20),
    plastic(BURGUNDY, 0.25),
  );
  build.position.y = 0.19;
  build.castShadow = true;
  group.add(build);
  return {
    group,
    tick: (time) => {
      const x = -1.75 + ((time * 0.75) % 3.5);
      build.position.x = x;
      for (const gate of gates) {
        gate.material.color.set(x > gate.x ? "#6ee7b7" : PAPER);
      }
    },
  };
}

/** A bar chart that keeps moving. */
function observabilityMiniature(): Miniature {
  const group = new Group();
  const bars = Array.from({ length: 11 }, (_, i) => {
    const bar = block(
      0.2,
      1,
      0.42,
      plastic(i === 7 ? BURGUNDY : i % 2 ? MINT : "#6ee7b7"),
      0.03,
    );
    bar.position.x = (i - 5) * 0.32;
    group.add(bar);
    return bar;
  });
  const tick = (time: number) => {
    bars.forEach((bar, i) => {
      const height =
        0.16 + (Math.sin(time * 1.1 + i * 0.85) * 0.5 + 0.5) * 0.34;
      bar.scale.y = height;
      bar.position.y = height / 2;
    });
  };
  tick(0);
  return { group, tick };
}

/** A padlock resting on the foundation. */
function securityMiniature(): Miniature {
  const group = new Group();
  const lock = new Group();
  const body = block(1, 0.26, 0.86, plastic(BURGUNDY, 0.3), 0.09);
  body.position.y = 0.14;
  const shackle = new Mesh(
    new TorusGeometry(0.31, 0.075, 18, 44, Math.PI),
    metal(),
  );
  shackle.rotation.x = -Math.PI / 2;
  shackle.position.set(0, 0.14, -0.42);
  shackle.castShadow = true;
  const keyhole = new Mesh(new CylinderGeometry(0.09, 0.09, 0.02, 24), metal());
  keyhole.position.set(0, 0.275, 0.05);
  lock.add(body, shackle, keyhole);
  lock.rotation.y = 0.3;
  group.add(lock);
  for (const x of [-1.5, 1.5]) {
    const key = block(0.62, 0.12, 0.62, metal(), 0.05);
    key.position.set(x, 0.07, 0);
    group.add(key);
  }
  return { group };
}

const MINIATURES: Record<StackLayer, () => Miniature> = {
  frontend: frontendMiniature,
  backend: backendMiniature,
  infra: infraMiniature,
  ci_cd: pipelineMiniature,
  observability: observabilityMiniature,
  security: securityMiniature,
};

function disposeMeshes(root: Object3D) {
  root.traverse((node) => {
    if (!(node instanceof Mesh)) return;
    node.geometry.dispose();
    for (const material of [node.material].flat()) {
      if ("map" in material) (material.map as Texture | null)?.dispose();
      material.dispose();
    }
  });
}

function edgeLabel(image: ImageBitmap) {
  const texture = new Texture(image);
  texture.flipY = false;
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  const width = WIDTH * 0.95;
  return new Mesh(
    new PlaneGeometry(width, (width * LABEL_SIZE.height) / LABEL_SIZE.width),
    new MeshBasicMaterial({
      map: texture,
      transparent: true,
      toneMapped: false,
    }),
  );
}

/** Some browsers fall back to the CPU without admitting to the caveat. */
function isSoftware(context: WebGL2RenderingContext) {
  const info = context.getExtension("WEBGL_debug_renderer_info");
  const name = String(
    context.getParameter(info?.UNMASKED_RENDERER_WEBGL ?? context.RENDERER),
  );
  return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
}

/** Prefers a GPU; reports when the browser can only draw in software. */
function createRenderer(canvas: StackSurface) {
  const attributes: WebGLContextAttributes = {
    alpha: true,
    antialias: true,
    depth: true,
    stencil: false,
    premultipliedAlpha: true,
  };
  const open = (extra?: WebGLContextAttributes) =>
    canvas.getContext("webgl2", {
      ...attributes,
      ...extra,
    }) as WebGL2RenderingContext | null;
  const fast = open({ failIfMajorPerformanceCaveat: true });
  const context = fast ?? open();
  if (!context) return null;
  try {
    const renderer = new WebGLRenderer({
      canvas,
      context,
      alpha: true,
      antialias: true,
      stencil: false,
    });
    return { renderer, software: !fast || isSoftware(context) };
  } catch {
    return null;
  }
}

/**
 * The stack as six physical slabs. Returns null when WebGL is unavailable,
 * in which case the page keeps working from its DOM controls alone.
 */
export function createStackScene(
  canvas: StackSurface,
  { layers, labels, reducedMotion, ...settings }: StackSceneSettings,
  { onReady, onSelect, onCursor }: StackSceneEvents,
): StackScene | null {
  const created = createRenderer(canvas);
  if (!created) return null;
  const { renderer, software } = created;
  /** Draws single frames on demand: no idle motion, no transitions. */
  let still = reducedMotion || software;
  // Reading shader logs forces the browser to wait for the compiler.
  renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
  renderer.toneMapping = NeutralToneMapping;
  renderer.shadowMap.enabled = !software;
  renderer.shadowMap.type = PCFShadowMap;
  let pixelRatio = software ? 1 : Math.min(settings.pixelRatio, 1.75);
  renderer.setPixelRatio(pixelRatio);

  const scene = new Scene();
  const sun = new DirectionalLight("#fffaf2", 1.75);
  sun.position.set(-3.4, 9, 6.4);
  sun.castShadow = !software;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.radius = 5;
  sun.shadow.bias = -0.0008;
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, {
    left: -5,
    right: 5,
    top: 6,
    bottom: -6,
    near: 1,
    far: 24,
  });
  sun.shadow.camera.updateProjectionMatrix();
  // Two plain lights stand in for a reflection map, which costs the graphics
  // card over half a second and makes the page stutter on the way here.
  const rim = new DirectionalLight("#c9ffe6", 1.5);
  rim.position.set(5, 3.2, -6);
  const room = new HemisphereLight("#eafff5", "#8fd6b6", 1.45);
  scene.add(sun, sun.target, rim, room);

  const camera = new PerspectiveCamera(26, 1, 0.1, 60);
  const stack = new Group();
  scene.add(stack);

  // A soft contact shadow, so the stack rests on something without a floor.
  const contact = new Mesh(
    new PlaneGeometry(WIDTH * 2.1, DEPTH * 2.4),
    new MeshBasicMaterial({
      map: drawTexture(256, 256, (ctx) => {
        const shade = ctx.createRadialGradient(128, 128, 20, 128, 128, 128);
        shade.addColorStop(0, "rgba(2, 14, 9, 0.85)");
        shade.addColorStop(0.45, "rgba(2, 14, 9, 0.5)");
        shade.addColorStop(1, "rgba(2, 14, 9, 0)");
        ctx.fillStyle = shade;
        ctx.fillRect(0, 0, 256, 256);
      }),
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  contact.rotation.x = -Math.PI / 2;
  contact.position.y = -0.02;
  stack.add(contact);

  const slabs = layers.map((layer, index) => {
    const group = new Group();
    const material = plastic(SLABS[layer], 0.46);
    material.emissive.set("#6ee7b7");
    group.add(block(WIDTH, HEIGHT, DEPTH, material, 0.09));
    const front = edgeLabel(labels[index]);
    front.position.z = DEPTH / 2 + 0.003;
    const back = front.clone();
    back.position.z = -DEPTH / 2 - 0.003;
    back.rotation.y = Math.PI;
    group.add(front, back);
    const miniature = MINIATURES[layer]();
    miniature.group.position.y = HEIGHT / 2;
    group.add(miniature.group);
    stack.add(group);
    return { group, material, miniature, y: 0, z: 0, glow: 0 };
  });

  const state = {
    selected: 0,
    explode: 0,
    explodeTarget: 0,
    yaw: -0.62,
    yawV: 0,
    visible: false,
    /** Shaders are compiled off the main thread before the first frame. */
    ready: false,
    frame: 0,
    last: 0,
    time: 0,
    span: 0,
  };

  const layout = (snap: boolean, dt: number) => {
    const ease = snap ? 1 : 1 - Math.exp(-dt * 7);
    let delta = Math.abs(state.explodeTarget - state.explode);
    state.explode += (state.explodeTarget - state.explode) * ease;
    const gap = MathUtils.lerp(0.5, 0.98, state.explode);
    let y = HEIGHT / 2;
    for (let i = slabs.length - 1; i >= 0; i -= 1) {
      const item = slabs[i];
      const active = i === state.selected;
      const targetZ = active ? 0.42 * state.explode : 0;
      delta = Math.max(delta, Math.abs(y - item.y), Math.abs(targetZ - item.z));
      item.y += (y - item.y) * ease;
      item.z += (targetZ - item.z) * ease;
      item.glow += ((active ? 1 : 0) - item.glow) * ease;
      item.group.position.set(0, item.y, item.z);
      item.material.emissiveIntensity = item.glow * 0.1;
      const room = gap - HEIGHT + (active ? 0.5 * state.explode : 0);
      if (i > 0) {
        const scale = MathUtils.clamp((room - 0.02) / 0.62, 0.08, 1);
        item.miniature.group.scale.y +=
          (scale - item.miniature.group.scale.y) * ease;
      }
      y += gap + (active && i > 0 ? 0.5 * state.explode : 0);
    }
    const span = y + 0.9;
    state.span += (span - state.span) * ease;
    return delta;
  };

  const frameCamera = () => {
    const aspect = camera.aspect;
    const middle = state.span / 2 - 0.12;
    const half = Math.tan(MathUtils.degToRad(camera.fov / 2));
    const distance = Math.max(
      (state.span * 0.5 + 1.15) / half,
      3.05 / (half * aspect),
    );
    camera.position.set(0, middle + distance * 0.36, distance * 0.95);
    camera.lookAt(0, middle, 0);
  };

  let samples = 0;
  let sampled = 0;
  /** Trades detail for speed until the animation runs smoothly. */
  const adapt = (delta: number) => {
    if (still || delta <= 0 || delta > 1000) return;
    sampled += delta;
    samples += 1;
    if (samples < 24) return;
    const average = sampled / samples;
    samples = 0;
    sampled = 0;
    if (average < 34) return;
    if (average > 110) {
      still = true;
    } else if (pixelRatio > 1) {
      pixelRatio = 1;
      renderer.setPixelRatio(1);
      renderer.setSize(size.width, size.height, false);
    } else if (renderer.shadowMap.enabled) {
      renderer.shadowMap.enabled = false;
      sun.castShadow = false;
    } else {
      still = true;
    }
  };

  /** Slow turn from side to side while nobody is dragging. */
  const sway = () => Math.sin(state.time * 0.4) * 0.09;

  const draw = (now: number) => {
    state.frame = 0;
    const elapsed = now - state.last;
    const dt = frameDelta(now, state.last);
    state.last = now;
    adapt(elapsed);
    if (!still) state.time += dt;

    const moving = layout(still, dt);
    state.yaw += state.yawV * dt;
    state.yawV *= Math.exp(-dt * 2.6);
    stack.rotation.y = state.yaw + (still || drag ? 0 : sway());
    for (const { miniature } of slabs) miniature.tick?.(state.time);
    frameCamera();
    renderer.render(scene, camera);

    const busy =
      !still || moving > 0.002 || Math.abs(state.yawV) > 0.01 || drag;
    if (state.visible && busy) request();
  };

  const request = () => {
    if (state.frame || !state.visible || !state.ready) return;
    if (!state.last) state.last = performance.now();
    state.frame = requestAnimationFrame(draw);
  };
  const wake = () => {
    if (!state.frame) state.last = performance.now();
    request();
  };

  let size = { width: 1, height: 1 };
  const resize = (next: typeof size) => {
    if (!next.width || !next.height) return;
    size = next;
    renderer.setSize(size.width, size.height, false);
    camera.aspect = size.width / size.height;
    camera.updateProjectionMatrix();
    wake();
  };

  let drag: { px: number; time: number; moved: boolean } | null = null;
  const raycaster = new Raycaster();
  const layerAt = ({ x, y }: StackPointer) => {
    raycaster.setFromCamera(new Vector2(x, y), camera);
    let node: Object3D | null =
      raycaster.intersectObject(stack, true)[0]?.object ?? null;
    while (node && node.parent !== stack) node = node.parent;
    return slabs.findIndex((item) => item.group === node);
  };

  const press = ({ px, time }: StackPointer) => {
    drag = { px, time, moved: false };
    // Keep the pose when the idle sway pauses, so the stack does not jump.
    state.yaw = stack.rotation.y;
    state.yawV = 0;
    wake();
  };
  const move = (at: StackPointer) => {
    if (!drag) {
      onCursor(layerAt(at) >= 0 ? "pointer" : "grab");
      return;
    }
    const dx = at.px - drag.px;
    if (!drag.moved && Math.abs(dx) < 5) return;
    const dt = Math.max(1, at.time - drag.time) / 1000;
    state.yaw += dx * 0.0085;
    state.yawV = MathUtils.clamp((dx * 0.0085) / dt, -7, 7) * 0.7;
    drag = { px: at.px, time: at.time, moved: true };
    onCursor("grabbing");
    wake();
  };
  const release = (at: StackPointer) => {
    if (!drag) return;
    const { moved, time } = drag;
    drag = null;
    state.yaw -= still ? 0 : sway();
    if (still || at.time - time > 90) state.yawV = 0;
    if (!moved && at.kind === "up") {
      const index = layerAt(at);
      if (index >= 0) onSelect(index);
    }
    onCursor("grab");
    wake();
  };

  layout(true, 0);
  frameCamera();
  let disposed = false;
  const start = () => {
    if (disposed) return;
    state.ready = true;
    // Drawn even off screen: the first frame finishes the shaders and places
    // every mesh, so "ready" means the stack can be both seen and clicked.
    state.last = performance.now();
    draw(state.last);
    onReady();
  };
  renderer.compileAsync(scene, camera).then(start, start);

  return {
    select: (index) => {
      state.selected = index;
      wake();
    },
    explode: (amount) => {
      state.explodeTarget = MathUtils.clamp(amount, 0, 1);
      wake();
    },
    setVisible: (visible) => {
      state.visible = visible;
      if (visible) wake();
    },
    resize,
    pointer: (at) => {
      if (at.kind === "down") press(at);
      else if (at.kind === "move") move(at);
      else release(at);
    },
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(state.frame);
      state.visible = false;
      disposeMeshes(scene);
      renderer.dispose();
    },
  };
}
