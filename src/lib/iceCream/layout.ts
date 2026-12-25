import * as THREE from "three";
import type { Mix } from "./mix";
import { createRandom, hashString } from "./random";
import { TOPPING_BY_ID, type Topping, type ToppingId } from "./toppings";

/** Distance from the scoop's centre to its surface in a given direction. */
export type SurfaceRadius = (direction: THREE.Vector3) => number;

export interface ScoopPlacement { position: THREE.Vector3; rotation: number; scale: number }
export interface Piece { position: THREE.Vector3; quaternion: THREE.Quaternion; scale: number }
export interface Arrangement {
  scoops: ScoopPlacement[];
  pieces: Map<ToppingId, Piece[]>;
  /** Indexes of the scoops that a poured sauce covers. */
  sauced: number[];
  /** Vertical extent used to frame the camera. */
  bottom: number;
  top: number;
  width: number;
}

const UP = new THREE.Vector3(0, 1, 0);
const GOLDEN = 2.39996;

/** Radius lookup table built once from the model, so placing a piece needs no raycasting. */
export const createSurfaceRadius = (geometry: THREE.BufferGeometry): SurfaceRadius => {
  const COLS = 64, ROWS = 32;
  const sum = new Float32Array(COLS * ROWS), hits = new Uint16Array(COLS * ROWS);
  const cell = (d: THREE.Vector3) => {
    const row = Math.min(ROWS - 1, Math.floor((Math.acos(THREE.MathUtils.clamp(d.y, -1, 1)) / Math.PI) * ROWS));
    const col = Math.floor(((Math.atan2(d.z, d.x) / (Math.PI * 2) + 1) % 1) * COLS) % COLS;
    return row * COLS + col;
  };
  const p = new THREE.Vector3(), position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++) {
    p.fromBufferAttribute(position, i);
    const length = p.length(), at = cell(p.divideScalar(length || 1));
    sum[at] += length; hits[at]++;
  }
  return (direction) => { const at = cell(direction); return hits[at] ? sum[at] / hits[at] : 1; };
};

const CONE_STEP = 1.28;
const CUP_LAYOUTS: { at: [number, number, number]; scale: number }[][] = [
  [{ at: [0, 0.34, 0], scale: 1.12 }],
  [{ at: [-0.58, 0.42, 0.05], scale: 0.8 }, { at: [0.58, 0.42, -0.05], scale: 0.8 }],
  [{ at: [-0.56, 0.42, 0.26], scale: 0.74 }, { at: [0.56, 0.42, 0.26], scale: 0.74 }, { at: [0, 0.52, -0.6], scale: 0.74 }],
];

const placeScoops = (mix: Mix): ScoopPlacement[] =>
  mix.vessel === "cone"
    ? mix.scoops.map((_, i) => ({
        position: new THREE.Vector3(i === 0 ? 0 : i % 2 ? 0.05 : -0.05, 0.6 + i * CONE_STEP, i === 1 ? 0.03 : 0),
        rotation: i * 2.1, scale: 1 - i * 0.06,
      }))
    : mix.scoops.map((_, i) => {
        const { at, scale } = CUP_LAYOUTS[mix.scoops.length - 1][i];
        return { position: new THREE.Vector3(...at), rotation: 0.7 + i * 2.1, scale };
      });

/**
 * Places every topping. Selections are handled in the order they were made and each one has its
 * own seed, so adding a topping never moves the ones that are already there.
 */
export const arrange = (mix: Mix, surfaceRadius: SurfaceRadius): Arrangement => {
  const scoops = placeScoops(mix);
  const isCone = mix.vessel === "cone";
  const topIndex = isCone ? scoops.length - 1 : 0;
  const exposed = isCone ? [topIndex] : scoops.map((_, i) => i);
  const hasSauce = mix.toppings.some((id) => TOPPING_BY_ID.get(id)?.sauce);
  const taken: { at: THREE.Vector3; radius: number }[] = [];
  const pieces = new Map<ToppingId, Piece[]>();

  const surfacePoint = (index: number, direction: THREE.Vector3, lift: number) => {
    const { position, rotation, scale } = scoops[index];
    const local = direction.clone().applyAxisAngle(UP, -rotation);
    return direction.clone().multiplyScalar(surfaceRadius(local) * scale + lift).add(position);
  };

  // The crown is where whipped cream and a cherry go: the top of a cone, the middle of a cup.
  const crown = isCone || scoops.length === 1
    ? surfacePoint(topIndex, UP, 0)
    : new THREE.Vector3(0, scoops.length === 2 ? 0.98 : 1.0, scoops.length === 2 ? 0 : 0.02);
  const hasWhip = mix.toppings.includes("whip");
  const hasCrown = hasWhip || mix.toppings.includes("cherry");
  if (hasCrown) taken.push({ at: crown, radius: hasWhip ? 0.4 : 0.22 });

  const placeOne = (topping: Topping, n: number, random: () => number): Piece => {
    const size = topping.scale ?? 1;
    let best: { at: THREE.Vector3; direction: THREE.Vector3; gap: number } | null = null;
    for (let attempt = 0; attempt < 40; attempt++) {
      const index = exposed[(n + attempt) % exposed.length];
      const [from, to] = topping.polar;
      // Uniform over the spherical cap, so small toppings do not bunch up at the top.
      const polar = Math.acos(THREE.MathUtils.lerp(Math.cos(from), Math.cos(to), random()));
      const azimuth = topping.pose === "stand" && attempt < 12
        ? -2.2 + n * 0.55 + random() * 0.35 // sticks go to the back so they never hide the scoop
        : n * GOLDEN + random() * 1.4 + 0.9;
      const direction = new THREE.Vector3(Math.sin(polar) * Math.cos(azimuth), Math.cos(polar), Math.sin(polar) * Math.sin(azimuth));
      const lift = (hasSauce && polar < 0.62 ? 0.05 : 0) - (topping.sink ?? 0) * size;
      const at = surfacePoint(index, direction, lift);
      const buried = scoops.some((other, i) => i !== index && at.distanceTo(other.position) < other.scale * 1.08);
      if (buried && attempt < 39) continue;
      const gap = taken.reduce((min, other) => Math.min(min, at.distanceTo(other.at) - other.radius - topping.radius * size), Infinity);
      if (!best || gap > best.gap) best = { at, direction, gap };
      if (gap > 0) break;
    }
    const { at, direction } = best ?? { at: crown.clone(), direction: UP.clone() };
    taken.push({ at, radius: topping.radius * size });
    const normal = topping.pose === "stand" ? direction.clone().lerp(UP, 0.45).normalize() : direction;
    const quaternion = new THREE.Quaternion().setFromUnitVectors(UP, normal)
      .multiply(new THREE.Quaternion().setFromAxisAngle(UP, random() * Math.PI * 2));
    if (topping.id === "cookie") quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2 - 0.15));
    return { position: at, quaternion, scale: size * (0.92 + random() * 0.16) };
  };

  for (const id of mix.toppings) {
    const topping = TOPPING_BY_ID.get(id);
    if (!topping || topping.nodes.length === 0) continue;
    const random = createRandom(hashString(id));
    if (topping.pose === "crown") {
      const position = crown.clone();
      if (id === "cherry" && hasWhip) position.y += 0.52;
      else position.y += (hasSauce ? 0.05 : 0) - (topping.sink ?? 0);
      const quaternion = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.6, id === "cherry" ? 0.12 : 0));
      pieces.set(id, [{ position, quaternion, scale: id === "whip" && !isCone ? 1.12 : 1 }]);
      continue;
    }
    const count = Math.round(topping.count * (isCone ? 1 : 1 + (scoops.length - 1) * 0.35));
    pieces.set(id, Array.from({ length: count }, (_, n) => placeOne(topping, n, random)));
  }

  const highest = scoops.reduce((max, { position, scale }) => Math.max(max, position.y + scale), 0);
  // Head room above the ice cream, so the camera never crops the tallest topping.
  const headRooms = [mix.toppings.length ? 0.55 : 0.1];
  if (mix.toppings.some((id) => id === "wafer" || id === "stick")) headRooms.push(0.95);
  if (hasCrown) headRooms.push(hasWhip && mix.toppings.includes("cherry") ? 1.4 : 0.85);
  const tall = Math.max(...headRooms);
  return { scoops, pieces, sauced: exposed, bottom: isCone ? -3.1 : -1.05, top: highest + tall, width: isCone ? 2.6 : 3.6 };
};
