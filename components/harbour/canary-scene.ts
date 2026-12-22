import type * as THREE from "three";

import { buildCrane, buildQuay, buildShip, clamp01, container, createStage, ease, reducedMotion, stencilReady } from "./kit";

const SLOTS = 10;
const SIZE: [number, number, number] = [3.7, 2.5, 2.5];
const DECK = 4.32;
const MOVE = 0.62;

type V3 = [number, number, number];
const slot = (i: number): V3 => [-7.4 + Math.floor(i / 2) * 3.95, DECK, i % 2 ? -1.55 : 1.55];
const store = (i: number, side: 0 | 1): V3 => [
  (side ? 6.6 : -8.6) + (i % 2) * 3.95,
  2.85 + Math.floor(i / 4) * 2.52,
  Math.floor(i / 2) % 2 ? -18 : -14.9,
];

type Move = { mesh: THREE.Mesh; from: V3; to: V3; lead: boolean };

export type CanaryScene = {
  /** Shows this share of traffic (percent) on version 2, and resolves once loaded. */
  setWeight: (weight: number) => Promise<void>;
  setFailing: (rate: number) => void;
  setNight: (night: boolean) => void;
  dispose: () => void;
};

/** Ten containers on deck, each one a tenth of the traffic. */
export async function mountCanary(canvas: HTMLCanvasElement): Promise<CanaryScene> {
  await stencilReady();
  const still = reducedMotion();
  let loaded = 0;
  let failing = 0;
  let clock = 0;
  let queue: Move[][] = [];
  let done: (() => void) | null = null;
  let hx = 0;
  let hy = 13;
  let hz = -8;

  const stage = createStage(canvas, { angle: -0.36, height: 0.56, distance: 63, target: [-0.5, 5.8, -5] }, (time, delta) => {
    if (!still) ship.position.y = Math.sin(time / 1.4) * 0.08;

    const batch = queue[0];
    let target: V3 = [hx, 13, -8];
    if (batch) {
      clock += delta;
      const t = still ? 1 : clamp01(clock / MOVE);
      for (const { mesh, from, to, lead } of batch) {
        const k = ease(t);
        mesh.position.set(
          from[0] + (to[0] - from[0]) * k,
          from[1] + (to[1] - from[1]) * k + Math.sin(Math.PI * k) * (lead ? 6.4 : 3.6),
          from[2] + (to[2] - from[2]) * k,
        );
        if (lead) target = [mesh.position.x, mesh.position.y + 1.4, mesh.position.z];
      }
      if (t === 1) {
        queue.shift();
        clock = 0;
      }
    }
    if (!queue.length && done) {
      const finish = done;
      done = null;
      finish();
    }
    const follow = still ? 1 : Math.min(1, delta * 14);
    hx += (target[0] - hx) * follow;
    hy += (target[1] - hy) * follow;
    hz += (target[2] - hz) * follow;
    hook(hx, hy, hz);

    const pulse = still ? 0.6 : 0.45 + 0.35 * Math.sin(time * 7);
    v2.forEach((m, i) => {
      const bad = i < loaded && i < Math.ceil(failing * loaded);
      for (const mat of m.material as THREE.MeshStandardMaterial[]) {
        mat.emissive.set(0xe3170a);
        mat.emissiveIntensity = bad ? pulse : 0;
      }
    });
  });
  const { scene } = stage;

  buildQuay(scene, -14, 14);
  const ship = buildShip(scene, 24, 6.4);
  const hook = buildCrane(scene, 14);
  // Versions swap places between deck and quay, so they stay in world space.
  const v1 = Array.from({ length: SLOTS }, (_, i) => container(scene, SIZE, slot(i), "#2a57b8", "v1"));
  const v2 = Array.from({ length: SLOTS }, (_, i) => container(scene, SIZE, store(i, 1), "#efb02e", "v2", "#1f1406"));

  return {
    setWeight(weight) {
      const next = Math.round((weight / 100) * SLOTS);
      const moves: Move[][] = [];
      for (let i = loaded; i < next; i++)
        moves.push([
          { mesh: v1[i]!, from: slot(i), to: store(i, 0), lead: false },
          { mesh: v2[i]!, from: store(i, 1), to: slot(i), lead: true },
        ]);
      for (let i = loaded - 1; i >= next; i--)
        moves.push([
          { mesh: v2[i]!, from: slot(i), to: store(i, 1), lead: true },
          { mesh: v1[i]!, from: store(i, 0), to: slot(i), lead: false },
        ]);
      loaded = next;
      queue = queue.concat(moves);
      return new Promise((resolve) => {
        done = resolve;
      });
    },
    setFailing(rate) {
      failing = rate;
    },
    setNight: stage.setNight,
    dispose: stage.dispose,
  };
}
