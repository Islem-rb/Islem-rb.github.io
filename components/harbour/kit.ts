import * as THREE from "three";

import { forced } from "./support";

export const SEA = { day: "#12677c", night: "#07242e" };
const LAMP = 0xffd9a0;

export type Hook = (x: number, y: number, z: number) => void;

export type Stage = {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  canvas: HTMLCanvasElement;
  /** Draw one frame soon. Used when nothing is animating. */
  invalidate: () => void;
  setNight: (night: boolean) => void;
  dispose: () => void;
};

export const reducedMotion = (): boolean => matchMedia("(prefers-reduced-motion: reduce)").matches;


/**
 * Renderer, camera, light and loop shared by both harbour scenes. Throws when
 * the browser has no usable WebGL, so the page can keep its still picture.
 */
export function createStage(
  canvas: HTMLCanvasElement,
  look: { angle: number; height: number; distance: number; target: [number, number, number]; bleed?: { left: number; bottom: number } },
  frame: (seconds: number, delta: number) => void,
): Stage {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    failIfMajorPerformanceCaveat: !forced(),
    preserveDrawingBuffer: forced(),
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, 10, 200);

  const sky = new THREE.HemisphereLight(0xffffff, 0x4a8fa0, 1.7);
  const sun = new THREE.DirectionalLight(0xfff1d6, 2.6);
  sun.position.set(-18, 34, 22);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, far: 100 });
  sun.shadow.bias = -0.0006;
  scene.add(sky, sun);

  const sea = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ opacity: 0.22 }));
  sea.rotation.x = -Math.PI / 2;
  sea.receiveShadow = true;
  scene.add(sea);

  let px = 0;
  let py = 0;
  let cx = 0;
  let cy = 0;
  const still = reducedMotion();
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    px = e.clientX / innerWidth - 0.5;
    py = e.clientY / innerHeight - 0.5;
  };
  if (!still) addEventListener("pointermove", onMove, { passive: true });

  const draw = (seconds: number, delta: number) => {
    cx += (px - cx) * Math.min(1, delta * 3);
    cy += (py - cy) * Math.min(1, delta * 3);
    const a = look.angle + cx * 0.22;
    camera.position.set(
      look.target[0] + Math.sin(a) * look.distance,
      look.distance * (look.height + cy * 0.07),
      look.target[2] + Math.cos(a) * look.distance,
    );
    camera.lookAt(...look.target);
    frame(seconds, delta);
    renderer.render(scene, camera);
  };

  // The loop only runs while the scene is on screen.
  let last = 0;
  const loop = (ms: number) => {
    const delta = last ? Math.min(0.05, (ms - last) / 1000) : 0;
    last = ms;
    draw(ms / 1000, delta);
  };
  const watcher = new IntersectionObserver(([entry]) => {
    last = 0;
    renderer.setAnimationLoop(entry?.isIntersecting ? loop : null);
  });
  watcher.observe(canvas);

  const resize = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    // `bleed`: how far the canvas reaches beyond the picture, as a share of it.
    const { left, bottom } = look.bleed ?? { left: 0, bottom: 0 };
    const pw = w / (1 + left);
    const ph = h / (1 + bottom);
    camera.aspect = pw / ph;
    camera.setViewOffset(pw, ph, -left * pw, 0, w, h);
    draw(last / 1000, 0);
  });
  resize.observe(canvas);

  return {
    scene,
    camera,
    canvas,
    invalidate: () => draw(last / 1000, 0),
    setNight(night) {
      sky.intensity = night ? 0.85 : 1.7;
      sky.color.set(night ? 0x8fb8ff : 0xffffff);
      sun.intensity = night ? 1.3 : 2.6;
      sun.color.set(night ? 0x9fc0ff : 0xfff1d6);
      scene.traverse((o) => {
        if (o instanceof THREE.PointLight || o instanceof THREE.SpotLight) o.visible = night;
        if (o instanceof THREE.Mesh && o.userData.glows) {
          (o.material as THREE.MeshStandardMaterial).emissiveIntensity = night ? 1.6 : 0;
        }
      });
    },
    dispose() {
      removeEventListener("pointermove", onMove);
      watcher.disconnect();
      resize.disconnect();
      scene.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        o.geometry.dispose();
        for (const m of [o.material].flat() as THREE.MeshStandardMaterial[]) {
          m.map?.dispose();
          m.dispose();
        }
      });
      renderer.dispose();
    },
  };
}

type Paint = number | THREE.Material | THREE.Material[];

export const paint = (color: number): THREE.MeshStandardMaterial =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.75 });

export function box(
  parent: THREE.Object3D,
  [w, h, d]: [number, number, number],
  p: Paint,
  [x, y, z]: [number, number, number],
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof p === "number" ? paint(p) : p);
  mesh.position.set(x, y, z);
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

/** Corrugated steel, with an optional name stencilled on it. */
export function steel(color: string, name?: string, ink = "#ffffff"): THREE.MeshStandardMaterial {
  const [w, h] = [1024, 452];
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  g.fillStyle = color;
  g.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 32) {
    g.fillStyle = "rgba(0,0,0,.13)";
    g.fillRect(x, 22, 9, h - 44);
    g.fillStyle = "rgba(255,255,255,.12)";
    g.fillRect(x + 16, 22, 7, h - 44);
  }
  g.strokeStyle = "rgba(0,0,0,.2)";
  g.lineWidth = 22;
  g.strokeRect(0, 0, w, h);
  if (name) {
    const family = getComputedStyle(document.body).getPropertyValue("--font-condensed") || "sans-serif";
    g.fillStyle = ink;
    g.textAlign = "center";
    g.textBaseline = "middle";
    let size = name.length < 4 ? 400 : 250;
    do g.font = `700 ${(size -= 6)}px ${family}`;
    while (g.measureText(name).width > w - 120);
    g.fillText(name, w / 2, h / 2 + size * 0.04);
  }
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return new THREE.MeshStandardMaterial({ map, roughness: 0.7 });
}

/** The labelled side faces the viewer. */
export function container(
  parent: THREE.Object3D,
  size: [number, number, number],
  at: [number, number, number],
  color: string,
  name?: string,
  ink?: string,
): THREE.Mesh {
  const side = steel(color);
  return box(parent, size, [side, side, side, side, name ? steel(color, name, ink) : side, side], at);
}

function lamp(parent: THREE.Object3D, at: [number, number, number], power: number, reach: number): void {
  const light = new THREE.PointLight(LAMP, power, reach, 1.6);
  light.position.set(...at);
  parent.add(light);
}

function glass(parent: THREE.Object3D, size: [number, number, number], at: [number, number, number]): void {
  const m = new THREE.MeshStandardMaterial({ color: 0x16323b, emissive: 0xffc970, emissiveIntensity: 0, roughness: 0.4 });
  const mesh = box(parent, size, m, at);
  mesh.castShadow = false;
  mesh.userData.glows = true;
}

export function buildQuay(scene: THREE.Scene, from: number, to: number): void {
  const w = to - from;
  const mid = (from + to) / 2;
  box(scene, [w, 1.6, 16], 0xcfd5d2, [mid, 0.8, -13]);
  box(scene, [w, 0.14, 0.7], 0xefb02e, [mid, 1.66, -5.5]);
  for (let x = from + 2; x < to; x += 5) box(scene, [0.7, 0.8, 0.7], 0x24363c, [x, 2, -5.7]);
  for (const x of [from + 1.2, to - 1.2]) {
    box(scene, [0.24, 9, 0.24], 0x24363c, [x, 6, -19]);
    glass(scene, [1.6, 0.3, 0.7], [x, 10.5, -18.6]);
    lamp(scene, [x, 9.6, -17.6], 220, 26);
  }
}

/** Hull and bridge. `length` is the deck behind the bow. */
export function buildShip(scene: THREE.Scene, length: number, bridge: number): THREE.Group {
  const ship = new THREE.Group();
  scene.add(ship);
  const stern = length - 8;
  const outline = new THREE.Shape();
  outline.moveTo(-17, 0);
  outline.quadraticCurveTo(-13, 3.4, -8, 3.5);
  outline.lineTo(stern, 3.5);
  outline.lineTo(stern, -3.5);
  outline.lineTo(-8, -3.5);
  outline.quadraticCurveTo(-13, -3.4, -17, 0);
  for (const [depth, color, y, scale] of [
    [0.8, 0xb93423, -0.3, 0.97],
    [2.3, 0x16323b, 0.5, 1],
    [0.25, 0xe9eeec, 2.8, 1.01],
  ] as const) {
    const g = new THREE.ExtrudeGeometry(outline, { depth, bevelEnabled: false, curveSegments: 24 });
    const m = new THREE.Mesh(g, paint(color));
    m.rotation.x = -Math.PI / 2;
    m.scale.set(scale, scale, 1);
    m.position.y = y;
    m.castShadow = m.receiveShadow = true;
    ship.add(m);
  }
  const x = stern - 2.2;
  box(ship, [3, bridge, 6], 0xf4f6f5, [x, 3 + bridge / 2, 0]);
  for (let y = 4.6; y < bridge + 1.4; y += 2.1) glass(ship, [2.2, 0.6, 0.1], [x, y, 3.02]);
  box(ship, [3.4, 1.5, 7.6], 0xf4f6f5, [x - 0.2, 3.7 + bridge, 0]);
  glass(ship, [3.5, 0.7, 7], [x - 0.3, 3.8 + bridge, 0]);
  box(ship, [1.3, 2.4, 1.3], 0xc93522, [x + 0.8, 5.6 + bridge, 0]);
  lamp(ship, [x - 4, 6 + bridge, 3], 160, 18);
  return ship;
}

/** A gantry crane on the quay. The returned hook moves the whole machine. */
export function buildCrane(scene: THREE.Scene, height: number): Hook {
  const crane = new THREE.Group();
  scene.add(crane);
  const white = 0xf4f6f5;
  for (const x of [-3.6, 3.6])
    for (const z of [-15, -7]) box(crane, [0.8, height, 0.8], white, [x, 1.6 + height / 2, z]);
  for (const z of [-7, -15]) box(crane, [8, 0.8, 0.8], white, [0, height + 1.2, z]);
  box(crane, [8, 0.8, 0.8], white, [0, height * 0.5, -15]);
  for (const x of [-1.4, 1.4]) box(crane, [0.6, 0.9, 27], 0xc93522, [x, height + 2, -5.5]);
  box(crane, [2.4, 0.5, 0.6], 0xc93522, [0, height + 2, 7.7]);
  box(crane, [3.6, 2.2, 4], 0xc93522, [0, height + 3.4, -14]);
  glass(crane, [3.7, 0.7, 2.6], [0, height + 3.6, -13.6]);
  lamp(crane, [0, height, 3], 420, 30);

  const trolley = box(crane, [3.4, 0.7, 2], 0x16323b, [0, height + 1.3, 0]);
  const spreader = box(crane, [4.4, 0.3, 1.8], 0xefb02e, [0, 0, 0]);
  const cables = [-1.2, 1.2].map((x) => box(crane, [0.1, 1, 0.1], 0x16323b, [x, 0, 0]));
  const top = height + 1;
  return (x, y, z) => {
    crane.position.x = x;
    trolley.position.z = spreader.position.z = z;
    spreader.position.y = y;
    for (const c of cables) {
      c.position.z = z;
      c.position.y = (top + y) / 2;
      c.scale.y = Math.max(0.1, top - y);
    }
  };
}

export const ease = (t: number): number => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
export const clamp01 = (t: number): number => Math.max(0, Math.min(1, t));

/** Waits for the stencil typeface, so names are not drawn in a fallback. */
export async function stencilReady(): Promise<void> {
  const family = getComputedStyle(document.body).getPropertyValue("--font-condensed").split(",")[0];
  if (family) await document.fonts.load(`700 100px ${family}`).catch(() => undefined);
}
