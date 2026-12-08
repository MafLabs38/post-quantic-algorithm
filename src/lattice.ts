// Two-dimensional lattice arithmetic: everything the page needs, nothing more.
// A basis is a pair of vectors; the lattice is every integer combination k1·b1 + k2·b2.

export interface Vec {
  readonly x: number;
  readonly y: number;
}

export type Basis = readonly [Vec, Vec];

/** One elementary move: b[target] ← b[target] + k·b[other]. It never changes the lattice. */
export interface Step {
  readonly target: 0 | 1;
  readonly k: number;
}

export const vec = (x: number, y: number): Vec => ({ x, y });
export const add = (a: Vec, b: Vec): Vec => vec(a.x + b.x, a.y + b.y);
export const sub = (a: Vec, b: Vec): Vec => vec(a.x - b.x, a.y - b.y);
export const scale = (a: Vec, k: number): Vec => vec(a.x * k, a.y * k);
export const dot = (a: Vec, b: Vec): number => a.x * b.x + a.y * b.y;
export const cross = (a: Vec, b: Vec): number => a.x * b.y - a.y * b.x;
export const norm = (a: Vec): number => Math.hypot(a.x, a.y);
export const lerp = (a: Vec, b: Vec, t: number): Vec => vec(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t);
export const rotate = (a: Vec, angle: number): Vec =>
  vec(a.x * Math.cos(angle) - a.y * Math.sin(angle), a.x * Math.sin(angle) + a.y * Math.cos(angle));

export const lerpBasis = (a: Basis, b: Basis, t: number): Basis => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

/** The coordinates (c1, c2) of t in the basis: t = c1·b1 + c2·b2. */
export function coordinates(basis: Basis, t: Vec): [number, number] {
  const [b1, b2] = basis;
  const det = cross(b1, b2);
  return [cross(t, b2) / det, cross(b1, t) / det];
}

export const combine = (basis: Basis, c1: number, c2: number): Vec =>
  add(scale(basis[0], c1), scale(basis[1], c2));

/** Babai's rounding: write t in the basis, round each coordinate. Exact with a good basis, hopeless with a bad one. */
export function babai(basis: Basis, t: Vec): Vec {
  const [c1, c2] = coordinates(basis, t);
  return combine(basis, Math.round(c1), Math.round(c2));
}

/** The angle between the two vectors, folded into [0°, 90°]. */
export function angleDeg(basis: Basis): number {
  const a = Math.abs(Math.atan2(cross(basis[0], basis[1]), dot(basis[0], basis[1])));
  return (Math.min(a, Math.PI - a) * 180) / Math.PI;
}

export const area = (basis: Basis): number => Math.abs(cross(basis[0], basis[1]));

export function applyStep(basis: Basis, step: Step): Basis {
  const other = basis[1 - step.target] as Vec;
  const moved = add(basis[step.target], scale(other, step.k));
  return step.target === 0 ? [moved, basis[1]] : [basis[0], moved];
}

export const samePoint = (a: Vec, b: Vec): boolean => norm(sub(a, b)) < 1e-6;

/**
 * Lagrange–Gauss reduction, one step at a time: subtract from the longer vector the integer multiple of the
 * shorter one that makes it shortest. Returns null once the basis is reduced (then the angle is at least 60°).
 */
export function gaussStep(basis: Basis): Step | null {
  const [b1, b2] = basis;
  const longer: 0 | 1 = dot(b1, b1) > dot(b2, b2) ? 0 : 1;
  const shorter = basis[1 - longer] as Vec;
  const mu = Math.round(dot(basis[longer], shorter) / dot(shorter, shorter));
  return mu === 0 ? null : { target: longer, k: -mu };
}

export const isReduced = (basis: Basis): boolean => gaussStep(basis) === null;

/** Turns a good basis into a bad one with `count` moves that each make a vector longer: the lattice is the same. */
export function scramble(basis: Basis, count: number, firstTarget: 0 | 1): { basis: Basis; steps: Step[] } {
  let current = basis;
  const steps: Step[] = [];
  for (let i = 0; i < count; i++) {
    const target = ((firstTarget + i) % 2) as 0 | 1;
    const k = dot(current[target], current[1 - target] as Vec) >= 0 ? 1 : -1;
    const step = { target, k };
    current = applyStep(current, step);
    steps.push(step);
  }
  return { basis: current, steps };
}

/** Calls `visit` for every lattice point inside the rectangle [minX, maxX] × [minY, maxY]. */
export function forEachPoint(
  basis: Basis,
  minX: number,
  maxX: number,
  minY: number,
  maxY: number,
  visit: (p: Vec, k1: number, k2: number) => void,
): void {
  const corners = [vec(minX, minY), vec(minX, maxY), vec(maxX, minY), vec(maxX, maxY)].map((c) =>
    coordinates(basis, c),
  );
  const k1s = corners.map((c) => c[0]);
  const k2s = corners.map((c) => c[1]);
  const from1 = Math.floor(Math.min(...k1s));
  const to1 = Math.ceil(Math.max(...k1s));
  const from2 = Math.floor(Math.min(...k2s));
  const to2 = Math.ceil(Math.max(...k2s));
  for (let k1 = from1; k1 <= to1; k1++) {
    for (let k2 = from2; k2 <= to2; k2++) {
      const p = combine(basis, k1, k2);
      if (p.x >= minX && p.x <= maxX && p.y >= minY && p.y <= maxY) visit(p, k1, k2);
    }
  }
}
