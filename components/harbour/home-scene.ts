import * as THREE from "three";

import { CARGO } from "@/lib/cargo";

import { box, buildCrane, buildGull, buildQuay, buildShip, buildSmoke, clamp01, container, createStage, ease, reducedMotion, steel, stencilReady } from "./kit";

const SIZE: [number, number, number] = [6.1, 2.7, 2.7];
const FRONT = 1.75;
const FLAGSHIP = CARGO.findIndex((c) => c.slug === "gitops-eks-platform");
const slotX = (i: number): number => -6.2 + (i % 3) * 6.4;
const slotY = (i: number): number => 4.45 + (2 - Math.floor(i / 3)) * 2.74;

export type HomeScene = {
  select: (slug: string | null) => void;
  setNight: (night: boolean) => void;
  dispose: () => void;
};

/** The harbour on the home page: one container per project, loaded by the crane. */
export async function mountHome(canvas: HTMLCanvasElement, onPick: (slug: string) => void): Promise<HomeScene> {
  await stencilReady();
  const still = reducedMotion();
  const holdIntro = new URLSearchParams(location.search).get("3d") === "poster";
  let selected = -1;
  let hovered = -1;
  let sail = 0;
  let intro = still ? 1 : 0;

  const stage = createStage(canvas, { angle: -0.42, height: 0.47, distance: 72, target: [1, 9.4, -4], bleed: { left: 0.5, right: 0.2, bottom: 0.4 }, turn: 0.5 }, (time, delta) => {
    if (!still) {
      ship.position.y = Math.sin(time / 1.4) * 0.1;
      ship.rotation.x = Math.sin(time / 1.9) * 0.005;
    }
    // Scrolling away sends the ship out of the harbour.
    if (!still) {
      life.forEach((tick) => tick(time));
      const b = canvas.getBoundingClientRect();
      const gone = clamp01((-b.top / b.height) * 1.7);
      sail += (gone - sail) * Math.min(1, delta * 5);
      ship.position.x = -34 * sail * sail;
      waves.forEach((w, i) => {
        w.position.x = ((((w.userData.x + time * 0.7 + 34) % 58) + 58) % 58) - 34;
        w.scale.x = 0.6 + 0.4 * Math.sin(time * 1.3 + i * 2.1);
      });
      wake.scale.x = Math.max(0.001, Math.min(1, sail * 2.4));
      wake.position.x = ship.position.x + 15;
    }
    if (!holdIntro) intro = Math.min(1, intro + delta / 3.4);

    // Intro: out over the ship, then down into the last free slot.
    const across = ease(clamp01(intro / 0.5));
    const down = ease(clamp01((intro - 0.5) / 0.32));
    const away = ease(clamp01((intro - 0.84) / 0.16));
    const x = slotX(FLAGSHIP);
    const z = -8 + across * (FRONT + 8);
    const y = 15.6 + (slotY(FLAGSHIP) - 15.6) * down;
    crates.forEach((m, i) => {
      if (i === FLAGSHIP && intro < 0.84) {
        m.position.set(x, y, z);
        return;
      }
      const out = i === selected ? 4.4 : i === hovered ? 1 : 0;
      m.position.y = slotY(i);
      m.position.z += (FRONT + out - m.position.z) * (still ? 1 : Math.min(1, delta * 8));
    });
    hook(x + (intro < 0.84 ? ship.position.x : 0), y + 1.5 + away * 5, z - away * 9);
  });
  const { scene, camera } = stage;

  buildQuay(scene, -11, 20);
  const spare = ["#c93522", "#efb02e", "#2a57b8", "#e9eeec", "#27754f", "#ee8136"].map((c) => steel(c));
  let n = 0;
  for (let x = -7.5; x < 19; x += 6.2)
    for (const z of [-18.6, -15.2]) {
      for (let y = 0; y < 1 + ((n * 7) % 3); y++) box(scene, [5.6, 2.4, 2.4], spare[(n * 5 + y * 2) % 6]!, [x, 2.8 + y * 2.42, z]);
      n++;
    }

  const ship = buildShip(scene, 23, 9);
  const hook = buildCrane(scene, 20);
  const crates = CARGO.map((c, i) => container(ship, SIZE, [slotX(i), slotY(i), FRONT], c.color, c.label, c.ink));
  for (let i = 0; i < 9; i++) box(ship, SIZE, spare[(i * 5 + 2) % 6]!, [slotX(i), slotY(i), -1.5]);

  const foam = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.22, depthWrite: false });
  const strip = (length: number, width: number, x: number, z: number, parent: THREE.Object3D = scene) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(length, width), foam);
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, 0.06, z);
    parent.add(m);
    return m;
  };
  const life = still
    ? []
    : [
        buildSmoke(ship, [13.6, 15.8, 0]),
        buildGull(scene, [-4, 19, 2], 7, 0),
        buildGull(scene, [-7, 16.5, 4], 5, 2.4),
        buildGull(scene, [9, 20.5, -4], 6, 4.1),
      ];
  // Small waves in front of the ship, and the wake it leaves behind.
  const waves = still ? [] : Array.from({ length: 16 }, (_, i) => {
    const x = -34 + ((i * 17) % 58);
    const w = strip(1.6 + (i % 4) * 0.7, 0.14, x, 5.6 + ((i * 7) % 11) * 0.85);
    w.userData.x = x;
    return w;
  });
  const wake = new THREE.Group();
  scene.add(wake);
  wake.scale.x = 0.001;
  for (const [z, l] of [[-2.2, 13], [0, 18], [2.2, 13], [3.6, 8]] as const) strip(l, 0.3, l / 2, z + 1.5, wake);

  const ray = new THREE.Raycaster();
  const point = new THREE.Vector2();
  const crateAt = (e: MouseEvent): number => {
    const b = canvas.getBoundingClientRect();
    point.set(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2);
    ray.setFromCamera(point, camera);
    const hit = ray.intersectObjects(crates, false)[0];
    return hit ? crates.indexOf(hit.object as THREE.Mesh) : -1;
  };
  canvas.onpointermove = (e) => {
    hovered = e.pointerType === "mouse" ? crateAt(e) : -1;
    canvas.style.cursor = hovered < 0 ? "" : "pointer";
    if (e.buttons) hovered = -1;
  };
  canvas.onpointerleave = () => {
    hovered = -1;
  };
  canvas.onclick = (e) => {
    if ("dragged" in canvas.dataset) return;
    const c = CARGO[crateAt(e)];
    if (c) onPick(c.slug);
  };

  return {
    select(slug) {
      selected = CARGO.findIndex((c) => c.slug === slug);
    },
    setNight: stage.setNight,
    dispose() {
      canvas.onpointermove = canvas.onpointerleave = canvas.onclick = null;
      stage.dispose();
    },
  };
}
