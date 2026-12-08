// Canvas plumbing: a crisp canvas that follows its container, a world-to-screen view, and the few shapes the
// chapters draw (points, arrows, cells, grid lines).

import { type Basis, type Vec, add, combine, coordinates, dot, norm, scale, sub, vec } from "./lattice";

export const colors = {
  bob: "#2dd4bf",
  eve: "#f472b6",
  noise: "#facc15",
  message: "#ffffff",
  point: "#55607a",
  text: "#e6e9f2",
  muted: "#8b93a7",
  bit0: "#60a5fa",
  bit1: "#fb923c",
} as const;

export const reducedMotion = (): boolean => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export interface Stage {
  readonly canvas: HTMLCanvasElement;
  readonly ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
}

/**
 * Sizes the canvas to its container (height from `heightFor(width)`), redraws on resize, and returns a function
 * that schedules a redraw on the next frame.
 */
export function createStage(
  canvas: HTMLCanvasElement,
  heightFor: (width: number) => number,
  draw: (stage: Stage) => void,
): () => void {
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D is not available");
  const stage: Stage = { canvas, ctx, width: 0, height: 0 };
  let scheduled = false;

  const paint = (): void => {
    scheduled = false;
    const dpr = window.devicePixelRatio || 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, stage.width, stage.height);
    draw(stage);
  };
  const request = (): void => {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(paint);
    }
  };
  const resize = (): void => {
    const width = Math.round(canvas.parentElement?.clientWidth ?? 320);
    const height = Math.round(heightFor(width));
    if (width === stage.width && height === stage.height) return;
    const dpr = window.devicePixelRatio || 1;
    stage.width = width;
    stage.height = height;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    request();
  };
  if (canvas.parentElement) new ResizeObserver(resize).observe(canvas.parentElement);
  resize();
  return request;
}

/** Maps world coordinates (y up) to CSS pixels (y down). */
export interface View {
  readonly cx: number;
  readonly cy: number;
  readonly unit: number;
}

export const toScreen = (view: View, p: Vec): Vec =>
  vec(view.cx + p.x * view.unit, view.cy - p.y * view.unit);
export const toWorld = (view: View, s: Vec): Vec =>
  vec((s.x - view.cx) / view.unit, (view.cy - s.y) / view.unit);

export function worldBounds(view: View, stage: Stage): [number, number, number, number] {
  const a = toWorld(view, vec(0, stage.height));
  const b = toWorld(view, vec(stage.width, 0));
  return [a.x, b.x, a.y, b.y];
}

export function disc(ctx: CanvasRenderingContext2D, at: Vec, radius: number, fill: string): void {
  ctx.beginPath();
  ctx.arc(at.x, at.y, radius, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function ring(
  ctx: CanvasRenderingContext2D,
  at: Vec,
  radius: number,
  stroke: string,
  width = 2,
): void {
  ctx.beginPath();
  ctx.arc(at.x, at.y, radius, 0, Math.PI * 2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.stroke();
}

/** An arrow between two screen points. */
export function arrow(ctx: CanvasRenderingContext2D, from: Vec, to: Vec, color: string, width = 3): void {
  const d = sub(to, from);
  const length = norm(d);
  if (length < 1) return;
  const u = scale(d, 1 / length);
  const head = Math.min(12, length / 2.5);
  const base = sub(to, scale(u, head));
  const side = vec(-u.y * head * 0.5, u.x * head * 0.5);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(base.x, base.y);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(to.x, to.y);
  ctx.lineTo(base.x + side.x, base.y + side.y);
  ctx.lineTo(base.x - side.x, base.y - side.y);
  ctx.closePath();
  ctx.fill();
}

/** The parallelogram center ± ½b1 ± ½b2: every point that Babai's rounding sends to `center` in this basis. */
export function roundingCell(
  ctx: CanvasRenderingContext2D,
  view: View,
  basis: Basis,
  center: Vec,
  fill: string,
  stroke: string,
): void {
  const corners = [
    [-0.5, -0.5],
    [0.5, -0.5],
    [0.5, 0.5],
    [-0.5, 0.5],
  ].map(([a, b]) => toScreen(view, add(center, combine(basis, a ?? 0, b ?? 0))));
  polygon(ctx, corners, fill, stroke);
}

/** The parallelogram spanned by the basis from `origin` (the fundamental cell). */
export function fundamentalCell(
  ctx: CanvasRenderingContext2D,
  view: View,
  basis: Basis,
  origin: Vec,
  fill: string,
  stroke: string,
): void {
  const corners = [vec(0, 0), basis[0], add(basis[0], basis[1]), basis[1]].map((c) =>
    toScreen(view, add(origin, c)),
  );
  polygon(ctx, corners, fill, stroke);
}

function polygon(ctx: CanvasRenderingContext2D, corners: Vec[], fill: string, stroke: string): void {
  ctx.beginPath();
  corners.forEach((c, i) => {
    if (i === 0) ctx.moveTo(c.x, c.y);
    else ctx.lineTo(c.x, c.y);
  });
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

/** The two families of lines {c1 = integer} and {c2 = integer} of a basis, clipped to the stage. */
export function gridLines(
  ctx: CanvasRenderingContext2D,
  view: View,
  stage: Stage,
  basis: Basis,
  color: string,
): void {
  const [minX, maxX, minY, maxY] = worldBounds(view, stage);
  const corners = [vec(minX, minY), vec(minX, maxY), vec(maxX, minY), vec(maxX, maxY)].map((c) =>
    coordinates(basis, c),
  );
  const centre = vec((minX + maxX) / 2, (minY + maxY) / 2);
  const diagonal = norm(vec(maxX - minX, maxY - minY));
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (const family of [0, 1] as const) {
    const values = corners.map((c) => c[family]);
    const from = Math.floor(Math.min(...values));
    const to = Math.ceil(Math.max(...values));
    if (to - from > 600) continue;
    const fixed = basis[family]; // the line {c_family = k} passes through k·fixed
    const along = basis[1 - family] as Vec; // and runs along the other vector
    const reach = diagonal / norm(along);
    for (let k = from; k <= to; k++) {
      // The parameter of the point of this line nearest to the centre of the view, ± enough to cross it.
      const start = scale(fixed, k);
      const mid = dot(sub(centre, start), along) / dot(along, along);
      const a = toScreen(view, add(start, scale(along, mid - reach)));
      const b = toScreen(view, add(start, scale(along, mid + reach)));
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
    }
  }
  ctx.stroke();
}

export function label(
  ctx: CanvasRenderingContext2D,
  text: string,
  at: Vec,
  color: string,
  align: CanvasTextAlign = "left",
  size = 13,
): void {
  ctx.font = `600 ${size}px system-ui, -apple-system, "Segoe UI", sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.lineWidth = 4;
  ctx.strokeStyle = "rgba(11, 15, 26, 0.85)";
  ctx.strokeText(text, at.x, at.y);
  ctx.fillStyle = color;
  ctx.fillText(text, at.x, at.y);
}

/** Hex color with an alpha channel. */
export function alpha(hex: string, a: number): string {
  const n = Number.parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}

/** Linear blend of two hex colors, as a hex color. */
export function mix(a: string, b: string, t: number): string {
  const p = Number.parseInt(a.slice(1), 16);
  const q = Number.parseInt(b.slice(1), 16);
  const channel = (shift: number): number =>
    Math.round(((p >> shift) & 255) * (1 - t) + ((q >> shift) & 255) * t);
  return `#${((channel(16) << 16) | (channel(8) << 8) | channel(0)).toString(16).padStart(6, "0")}`;
}

/** Runs `frame(t)` with t from 0 to 1 over `ms` (eased), or once at 1 when motion is reduced. */
export function animate(ms: number, frame: (t: number) => void, done?: () => void): void {
  if (reducedMotion()) {
    frame(1);
    done?.();
    return;
  }
  const start = performance.now();
  const tick = (now: number): void => {
    // A frame timestamp can precede the start time: clamp, or the first frame would run backwards.
    const raw = Math.min(1, Math.max(0, (now - start) / ms));
    frame(raw < 0.5 ? 4 * raw ** 3 : 1 - (-2 * raw + 2) ** 3 / 2);
    if (raw < 1) requestAnimationFrame(tick);
    else done?.();
  };
  requestAnimationFrame(tick);
}
