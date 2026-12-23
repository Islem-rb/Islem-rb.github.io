import * as THREE from "three";

import { box, buildGull, buildShip, buildSmoke, clamp01, container, createStage, ease, glass, lamp, paint, steel, stencilReady } from "./kit";

const GAP = 17;
const BELT = 2.2;
const SIZE: [number, number, number] = [4.4, 2.6, 2.6];
const RIDE = BELT + SIZE[1] / 2;
const at = (stop: number): number => stop * GAP;
/** 0 before `from`, 1 after `to`, eased between. */
const part = (t: number, from: number, to: number): number => ease(clamp01((t - from) / (to - from)));

export type VoyageScene = { setNight: (night: boolean) => void; dispose: () => void };

/** A screen with code on it, drawn line by line. */
function codeScreen(): { material: THREE.MeshBasicMaterial; type: (share: number) => void } {
  const c = document.createElement("canvas");
  c.width = 640;
  c.height = 400;
  const g = c.getContext("2d")!;
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  const lines = [[0, 180, 120], [1, 240], [1, 90, 200], [2, 260, 80], [2, 150], [1, 60], [1, 210, 110], [2, 300], [1, 60], [0, 40]];
  const colors = ["#efb02e", "#ffffff", "#7fc4d6", "#f08a78"];
  let shown = -1;
  return {
    material: new THREE.MeshBasicMaterial({ map }),
    type(share) {
      const count = Math.round(share * lines.length * 6);
      if (count === shown) return;
      shown = count;
      g.fillStyle = "#0b2a33";
      g.fillRect(0, 0, 640, 400);
      lines.forEach(([indent = 0, ...words], row) => {
        const k = clamp01(count / 6 - row);
        let x = 44 + indent * 44;
        words.forEach((w, i) => {
          g.fillStyle = colors[(row + i * 2) % 4]!;
          g.fillRect(x, 34 + row * 35, w * k, 15);
          x += w * k + 18;
        });
      });
      map.needsUpdate = true;
    },
  };
}

export async function mountVoyage(canvas: HTMLCanvasElement, onStop: (stop: number) => void): Promise<VoyageScene> {
  await stencilReady();
  const track = canvas.closest("section")!;
  // `?3d=poster` lays the whole route out for the still picture.
  const poster = new URLSearchParams(location.search).get("3d") === "poster";
  let t = 0;
  let stop = 0;
  let first = true;

  const look = {
    angle: 0.34,
    height: 0.5,
    distance: 50,
    target: [0, 4.4, 0] as [number, number, number],
    fit: (w: number, h: number) =>
      poster
        ? { distance: 52, x: 0.5, y: 0.5 }
        : w > 900
        ? { distance: Math.max(48, (74 * h) / w), x: 0.64, y: 0.57 }
        : { distance: 90, x: 0.5, y: 0.39 },
  };

  const stage = createStage(canvas, look, (time, delta) => {
    const b = track.getBoundingClientRect();
    // Rest at each stop for part of the way, so there is time to read.
    const raw = clamp01(-b.top / Math.max(1, b.height - innerHeight)) * 4;
    const base = Math.min(3, Math.floor(raw));
    const wanted = base + part(raw - base, 0.18, 0.82);
    t = first ? wanted : t + (wanted - t) * Math.min(1, delta * 6);
    first = false;
    const now = Math.round(t);
    if (now !== stop) onStop((stop = now));

    look.target[0] = poster ? at(2) : at(t) + 1;

    // 0: the code is typed, and lifts off the screen in blocks.
    screen.type(clamp01(0.45 + time * 0.12 - Math.floor((0.45 + time * 0.12) / 1.6) * 1.6));
    const built = poster ? 0 : part(t, 0.12, 0.8);
    blocks.forEach((m, i) => {
      const { home, loose } = m.userData as { home: THREE.Vector3; loose: THREE.Vector3 };
      m.visible = poster || t < 1;
      m.position.lerpVectors(loose, home, built);
      m.position.x += poster ? 0 : at(t);
      m.position.y += (1 - built) * Math.sin(time * 1.6 + i) * 0.18;
      m.rotation.set((1 - built) * (time * 0.4 + i), (1 - built) * (time * 0.3 + i * 2), 0);
    });

    // 1: they enter the workshop loose and come out as a container.
    gears.forEach((g, i) => (g.rotation.z = (i % 2 ? -1 : 1) * (time * 0.7 + t * 5)));
    crate.visible = t >= 1;

    // 2: scanned, then stamped.
    beam.position.x = at(2) + Math.sin(time * 1.8) * 2.4;
    const press = part(t, 1.93, 2) * (1 - part(t, 2, 2.12));
    stamp.position.y = 10.4 - press * 2.75;
    seal.visible = t >= 1.995;

    // 3: a hop from the belt to the deck, and the canary joins it.
    const hop = part(t, 2.45, 2.92);
    const sail = Math.max(0, t - 3) * GAP;
    const bob = Math.sin(time / 1.3) * 0.12;
    vessel.position.set(at(3) + sail, bob, SHIP_Z);
    const lane = Math.min(at(t), at(2) + 6.6);
    const deck = at(3) + sail + DECK.x;
    crate.position.set(
      hop > 0 ? lane + (deck - lane) * hop : at(t),
      RIDE + (DECK.y + bob - RIDE) * hop + Math.sin(Math.PI * hop) * 4.5,
      SHIP_Z * hop,
    );
    crate.rotation.y = Math.sin(Math.PI * hop) * 0.25;
    const perch = part(t, 2.8, 3);
    const beat = Math.max(0, Math.sin(time * 3.2)) ** 6;
    bird.position.set(crate.position.x - 0.6 + (1 - perch) * 9, crate.position.y + 1.95 + beat * 0.4 + (1 - perch) * 7, crate.position.z + 0.3);
    bird.visible = t > 2.75;
    bird.rotation.y = -0.9 + Math.sin(time * 0.9) * 0.6;
    wings.forEach((w, i) => (w.rotation.z = (i ? 1 : -1) * (0.15 + (1 - perch) * Math.abs(Math.sin(time * 14)) + beat * 0.7)));

    // 4: the lighthouse watches over it.
    light.rotation.y = time * 0.7;
    life.forEach((tick) => tick(time));
    waves.forEach((w, i) => (w.scale.x = 0.6 + 0.4 * Math.sin(time * 1.3 + i * 2.1)));
  });
  const { scene } = stage;

  // Quay and belt, as far as the ship.
  const end = at(2) + 9;
  const from = -10;
  const long = end - from;
  const mid = (end + from) / 2;
  box(scene, [long, 1.4, 13], 0xcfd5d2, [mid, 0.7, -2]);
  box(scene, [0.7, 0.14, 13], 0xefb02e, [end - 0.6, 1.47, -2]);
  box(scene, [long - 3.5, 0.8, 3.4], 0x24363c, [mid - 0.8, 1.8, 0]);
  for (const z of [-1.85, 1.85]) box(scene, [long - 3.5, 0.5, 0.3], 0xefb02e, [mid - 0.8, 2, z]);

  // Stop 0
  const desk = new THREE.Group();
  desk.position.set(-0.6, 1.4, -4.9);
  scene.add(desk);
  box(desk, [8.6, 0.45, 4.6], 0xe9eeec, [0, 0.25, 0]);
  for (let r = 0; r < 3; r++) for (let k = 0; k < 9; k++) box(desk, [0.62, 0.12, 0.5], 0x24363c, [-3.1 + k * 0.78, 0.53, -0.9 + r * 0.68]);
  box(desk, [2.4, 0.05, 1], 0xcfd5d2, [0, 0.5, 1.5]);
  const lid = new THREE.Group();
  lid.position.set(0, 0.45, -2.2);
  lid.rotation.x = -0.24;
  desk.add(lid);
  box(lid, [8.6, 5.6, 0.3], 0x24363c, [0, 2.8, 0]);
  const screen = codeScreen();
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(8, 5), screen.material);
  pane.position.set(0, 2.85, 0.17);
  lid.add(pane);
  lamp(desk, [0, 4, 3], 90, 14);

  const tones = [0xc93522, 0xefb02e, 0x7fc4d6, 0xffffff].map(paint);
  const blocks: THREE.Mesh[] = [];
  const [nx, ny, nz] = [5, 3, 3];
  for (let i = 0; i < nx * ny * nz; i++) {
    const [x, y, z] = [i % nx, Math.floor(i / nx) % ny, Math.floor(i / (nx * ny))];
    const m = box(scene, [0.84, 0.82, 0.82], tones[(i * 7 + y) % 4]!, [0, 0, 0]);
    const r = (k: number) => Math.sin(i * k) * 0.5;
    m.userData.home = new THREE.Vector3((x - 2) * 0.88, BELT + 0.43 + y * 0.86, (z - 1) * 0.86);
    m.userData.loose = new THREE.Vector3(r(12.9) * 8, 6 + r(78.2) * 5, -1 + r(37.7) * 4);
    blocks.push(m);
  }

  // Stop 1
  const shop = new THREE.Group();
  shop.position.x = at(1);
  scene.add(shop);
  box(shop, [6.4, 7, 1], 0xf4f6f5, [0, 4.9, -3.4]);
  for (const x of [-3, 3]) {
    box(shop, [0.7, 7, 0.9], 0xf4f6f5, [x, 4.9, 3]);
    box(shop, [0.7, 7, 0.9], 0xf4f6f5, [x, 4.9, -2.6]);
  }
  box(shop, [7.6, 1, 8.4], 0xc93522, [0, 8.8, -0.2]);
  box(shop, [6, 2, 0.5], 0xf4f6f5, [0, 7.3, 3]);
  box(shop, [1.1, 3.4, 1.1], 0x24363c, [2.2, 10.8, -2]);
  const gears = [[-1.5, 1.05], [0.35, 0.75]].map(([x = 0, r = 1]) => {
    const g = new THREE.Group();
    g.position.set(x, 7.35, 3.45);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.78, r * 0.78, 0.3, 20), paint(0xefb02e));
    m.rotation.x = Math.PI / 2;
    g.add(m);
    for (let i = 0; i < 8; i++) {
      const tooth = box(g, [r * 0.34, r * 0.4, 0.3], 0xefb02e, [Math.cos((i * Math.PI) / 4) * r * 0.86, Math.sin((i * Math.PI) / 4) * r * 0.86, 0]);
      tooth.rotation.z = (i * Math.PI) / 4 - Math.PI / 2;
    }
    box(g, [r * 0.4, r * 0.4, 0.4], 0x24363c, [0, 0, 0]);
    shop.add(g);
    return g;
  });
  for (let i = 0; i < 3; i++) box(shop, [0.4, 0.4, 0.2], new THREE.MeshBasicMaterial({ color: 0x5fd38a }), [1.55 + i * 0.6, 7.35, 3.3]);
  lamp(shop, [0, 5.4, 5.6], 60, 14);

  // Stop 2
  const gate = new THREE.Group();
  gate.position.x = at(2);
  scene.add(gate);
  for (const z of [-3, 3]) box(gate, [1.5, 8.4, 0.9], 0xf4f6f5, [0, 5.6, z]);
  box(gate, [2.2, 1.3, 7.4], 0x2a57b8, [0, 10.2, 0]);
  glass(gate, [1.52, 0.5, 0.92], [0, 8.4, 3]);
  const beam = new THREE.Mesh(
    new THREE.PlaneGeometry(4.6, 4.2),
    new THREE.MeshBasicMaterial({ color: 0x7dffb0, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false }),
  );
  beam.rotation.y = Math.PI / 2;
  beam.position.set(at(2), 4.3, 0);
  scene.add(beam);
  const stamp = new THREE.Group();
  stamp.position.set(at(2), 10.4, 0);
  scene.add(stamp);
  box(stamp, [0.5, 3, 0.5], 0x24363c, [0, -1.2, 0]);
  box(stamp, [2, 0.5, 1.7], 0xc93522, [0, -2.7, 0]);
  lamp(gate, [0, 7.6, 4], 90, 12);

  // The container, with its seal
  const crate = container(scene, SIZE, [at(1), RIDE, 0], "#c93522", "v2");
  const mark = document.createElement("canvas");
  mark.width = mark.height = 128;
  const g = mark.getContext("2d")!;
  g.fillStyle = "#ffffff";
  g.beginPath();
  g.arc(64, 64, 60, 0, 7);
  g.fill();
  g.strokeStyle = "#27754f";
  g.lineWidth = 15;
  g.lineCap = g.lineJoin = "round";
  g.beginPath();
  g.moveTo(35, 66);
  g.lineTo(56, 87);
  g.lineTo(94, 43);
  g.stroke();
  const seal = new THREE.Mesh(
    new THREE.CircleGeometry(0.62, 32),
    new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(mark), roughness: 0.8 }),
  );
  seal.position.set(1.35, 0.5, SIZE[2] / 2 + 0.02);
  crate.add(seal);

  // Stop 3
  const SHIP_Z = 1;
  const SHRINK = 0.62;
  const DECK = { x: -2.2, y: 3.05 * SHRINK + SIZE[1] / 2 };
  const vessel = new THREE.Group();
  scene.add(vessel);
  const ship = buildShip(scene, 21, 8);
  ship.scale.setScalar(SHRINK);
  // This ship sails to the right.
  ship.rotation.y = Math.PI;
  vessel.add(ship);
  const blue = steel("#2a57b8", "v1");
  const side = steel("#2a57b8");
  for (const x of [2.5, 7]) box(vessel, SIZE, [side, side, side, side, blue, side], [x - 0.1, DECK.y, 0]);
  const bird = new THREE.Group();
  scene.add(bird);
  const yellow = paint(0xffd21f);
  const ball = (r: number, m: THREE.Material, x: number, y: number, z: number) => {
    const s = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 2), m);
    s.position.set(x, y, z);
    s.castShadow = true;
    bird.add(s);
  };
  ball(0.62, yellow, 0, 0, 0);
  ball(0.42, yellow, 0, 0.66, 0.26);
  ball(0.07, paint(0x122a31), -0.24, 0.76, 0.58);
  ball(0.07, paint(0x122a31), 0.24, 0.76, 0.58);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.36, 8), paint(0xee8136));
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, 0.62, 0.78);
  bird.add(beak);
  box(bird, [0.36, 0.12, 0.8], yellow, [0, 0.02, -0.8]).rotation.x = 0.45;
  const wings = [-1, 1].map((s) => {
    const p = new THREE.Group();
    p.position.set(s * 0.52, 0.18, 0);
    box(p, [0.14, 0.6, 0.8], 0xefb02e, [s * 0.08, -0.22, -0.08]);
    bird.add(p);
    return p;
  });

  // Stop 4
  const isle = new THREE.Group();
  isle.position.set(at(4) + 3, 0, -10);
  scene.add(isle);
  for (const [r, h, x, z] of [[5.4, 1.6, 0, 0], [3.8, 2.8, -0.6, -0.4], [2.2, 1.3, 4.4, 1.8]] as const) {
    const rock = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.76, r, h, 9), new THREE.MeshStandardMaterial({ color: 0x8fa3a3, roughness: 1, flatShading: true }));
    rock.position.set(x, h / 2, z);
    rock.castShadow = rock.receiveShadow = true;
    isle.add(rock);
  }
  for (let i = 0; i < 5; i++) {
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(1.72 - (i + 1) * 0.13, 1.72 - i * 0.13, 2, 24), paint(i % 2 ? 0xffffff : 0xc93522));
    ring.position.set(-0.6, 3.8 + i * 2, -0.4);
    ring.castShadow = true;
    isle.add(ring);
  }
  box(isle, [3, 0.3, 3], 0x24363c, [-0.6, 12.9, -0.4]);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 1.5, 16), new THREE.MeshBasicMaterial({ color: 0xffe39a }));
  lens.position.set(-0.6, 13.8, -0.4);
  isle.add(lens);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(1.4, 1.2, 16), paint(0xc93522));
  cap.position.set(-0.6, 15.2, -0.4);
  isle.add(cap);
  const light = new THREE.Group();
  light.position.copy(lens.position);
  isle.add(light);
  // The beam fades out with distance.
  const fade = document.createElement("canvas");
  fade.width = 1;
  fade.height = 64;
  const f = fade.getContext("2d")!;
  const ramp = f.createLinearGradient(0, 0, 0, 64);
  ramp.addColorStop(0, "#ffffff");
  ramp.addColorStop(1, "#000000");
  f.fillStyle = ramp;
  f.fillRect(0, 0, 1, 64);
  const ray = new THREE.MeshBasicMaterial({ color: 0xffe9b0, transparent: true, opacity: 0.4, alphaMap: new THREE.CanvasTexture(fade), side: THREE.DoubleSide, depthWrite: false });
  for (const way of [-1, 1]) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(2.2, 17, 24, 1, true), ray);
    cone.rotation.z = (way * Math.PI) / 2;
    cone.position.x = way * 8.9;
    light.add(cone);
  }
  lamp(isle, [-0.6, 13.8, 2.4], 400, 34);

  const life = [
    buildSmoke(shop, [2.2, 12.6, -2]),
    buildGull(scene, [at(3) - 3, 14, -3], 6, 1),
    buildGull(scene, [at(4) - 2, 13, 1], 7, 3),
    buildGull(scene, [at(4) + 6, 16, -6], 5, 5),
  ];
  const foam = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.22, depthWrite: false });
  const waves = Array.from({ length: 34 }, (_, i) => {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(1.6 + (i % 4) * 0.7, 0.14), foam);
    w.rotation.x = -Math.PI / 2;
    w.position.set(-12 + ((i * 29) % 98), 0.05, 6 + ((i * 7) % 11));
    scene.add(w);
    return w;
  });

  return { setNight: stage.setNight, dispose: stage.dispose };
}
