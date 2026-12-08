// Shared drawing of a lattice scene: the camera that frames a set of bases, the lattice points and a basis drawn
// as two arrows with its fundamental cell.

import { type Basis, type Vec, add, forEachPoint, vec } from "./lattice";
import {
  type Stage,
  type View,
  alpha,
  arrow,
  disc,
  fundamentalCell,
  label,
  toScreen,
  worldBounds,
} from "./draw";

/** A camera that keeps the origin and every vector (and cell) of these bases in view, with a margin in pixels. */
export function frameBases(stage: Stage, bases: readonly Basis[], margin = 28): View {
  const points: Vec[] = [vec(0, 0)];
  for (const [b1, b2] of bases) points.push(b1, b2, add(b1, b2));
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const unit = Math.min(
    (stage.width - 2 * margin) / Math.max(maxX - minX, 1),
    (stage.height - 2 * margin) / Math.max(maxY - minY, 1),
  );
  return {
    unit,
    cx: stage.width / 2 - ((minX + maxX) / 2) * unit,
    cy: stage.height / 2 + ((minY + maxY) / 2) * unit,
  };
}

export const pointRadius = (view: View): number => Math.max(1.8, Math.min(4, view.unit * 0.09));

export function drawLatticePoints(stage: Stage, view: View, goodBasis: Basis, color: string): void {
  const [minX, maxX, minY, maxY] = worldBounds(view, stage);
  const r = pointRadius(view);
  forEachPoint(goodBasis, minX - 1, maxX + 1, minY - 1, maxY + 1, (p) => {
    disc(stage.ctx, toScreen(view, p), r, color);
  });
}

/** The basis as two arrows from the origin, with its fundamental cell. */
export function drawBasis(stage: Stage, view: View, basis: Basis, color: string): void {
  const { ctx } = stage;
  const origin = toScreen(view, vec(0, 0));
  fundamentalCell(ctx, view, basis, vec(0, 0), alpha(color, 0.14), color);
  const tips = basis.map((b) => toScreen(view, b));
  tips.forEach((tip, i) => {
    arrow(ctx, origin, tip, color, 3);
    label(ctx, i === 0 ? "b₁" : "b₂", vec(tip.x + 10, tip.y - 10), color, "left", 15);
  });
  disc(ctx, origin, 4.5, "#ffffff");
}
