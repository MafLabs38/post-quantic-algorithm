// Chapter 1: same coordinates, two bases. The points are drawn by their coordinates (−4…4 on each vector) in the
// current basis, joined by their grid; the cell (2, 2)–(4, 4) is highlighted. Scrambling the basis step by step
// turns the square into a flatter and flatter diamond. On demand, the whole lattice appears behind: it never moves.

import {
  type Basis,
  type Vec,
  add,
  angleDeg,
  applyStep,
  area,
  combine,
  forEachPoint,
  lerpBasis,
  norm,
  vec,
} from "../lattice";
import {
  type Stage,
  type View,
  alpha,
  animate,
  colors,
  createStage,
  disc,
  label,
  mix,
  toScreen,
  worldBounds,
} from "../draw";
import { keys, newKeys, onKeysChange } from "../keys";
import { formatNumber, onLangChange, t } from "../i18n";
import { byId } from "../dom";

const STEP_MS = 650;
const RANGE = 4; // coordinates from −RANGE to RANGE
const SQUARE = [vec(2, 2), vec(4, 2), vec(4, 4), vec(2, 4)];
const MIN_SPAN = 9; // world units: the good basis is not zoomed in more than this

/** A camera that frames these points, with a margin in pixels and at least MIN_SPAN units across. */
function frame(stage: Stage, points: Vec[], margin = 34): View {
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const unit = Math.min(
    (stage.width - 2 * margin) / Math.max(maxX - minX, MIN_SPAN),
    (stage.height - 2 * margin) / Math.max(maxY - minY, MIN_SPAN),
  );
  return {
    unit,
    cx: stage.width / 2 - ((minX + maxX) / 2) * unit,
    cy: stage.height / 2 + ((minY + maxY) / 2) * unit,
  };
}

const coordinateLabel = (c: Vec): string => `(${c.x}, ${c.y})`;

export function setupPerspective(): void {
  const canvas = byId<HTMLCanvasElement>("c1-canvas");
  const slider = byId<HTMLInputElement>("c1-steps");
  const toggle = byId<HTMLButtonElement>("c1-toggle");
  const allButton = byId<HTMLButtonElement>("c1-all");
  const surprise = byId("c1-surprise");
  const stats = byId("c1-stats");

  let states: Basis[] = [];
  let position = 0; // 0 = private basis, states.length - 1 = public basis, fractions in between
  let showAll = false;
  let generation = 0; // bumped by a new key or a slider move: a running animation stops

  const rebuild = (): void => {
    const pair = keys();
    states = [pair.privateBasis];
    for (const step of pair.steps) states.push(applyStep(states[states.length - 1] as Basis, step));
    slider.max = String(states.length - 1);
    position = 0;
    generation++;
  };

  const last = (): number => states.length - 1;
  const shown = (): Basis => {
    const p = Math.min(Math.max(position, 0), last());
    const i = Math.min(Math.floor(p), last() - 1);
    return lerpBasis(states[i] as Basis, states[i + 1] as Basis, p - i);
  };

  const redraw = createStage(
    canvas,
    (w) => Math.min(520, Math.max(320, w * 0.68)),
    (stage) => {
      const { ctx } = stage;
      const basis = shown();
      const color = mix(colors.bob, colors.eve, position / last());
      const at = (c: Vec): Vec => combine(basis, c.x, c.y);
      const coordinates: Vec[] = [];
      for (let i = -RANGE; i <= RANGE; i++) for (let j = -RANGE; j <= RANGE; j++) coordinates.push(vec(i, j));
      const view = frame(stage, coordinates.map(at));
      const s = (c: Vec): Vec => toScreen(view, at(c));

      // The whole lattice, on demand: it does not depend on the basis.
      if (showAll) {
        const [minX, maxX, minY, maxY] = worldBounds(view, stage);
        const r = Math.max(1.6, Math.min(3, view.unit * 0.08));
        forEachPoint(keys().privateBasis, minX, maxX, minY, maxY, (p) => {
          disc(ctx, toScreen(view, p), r, alpha(colors.point, 0.9));
        });
      }

      // The grid of these coordinates: lines of constant first and second coordinate.
      ctx.strokeStyle = alpha(color, 0.45);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let k = -RANGE; k <= RANGE; k++) {
        for (const [from, to] of [
          [vec(k, -RANGE), vec(k, RANGE)],
          [vec(-RANGE, k), vec(RANGE, k)],
        ] as const) {
          const a = s(from);
          const b = s(to);
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
        }
      }
      ctx.stroke();

      // The square (2, 2)–(4, 4), whatever shape it takes.
      ctx.beginPath();
      SQUARE.forEach((c, i) => {
        const p = s(c);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.closePath();
      ctx.fillStyle = alpha(colors.noise, 0.28);
      ctx.fill();
      ctx.strokeStyle = colors.noise;
      ctx.lineWidth = 2;
      ctx.stroke();

      // The points with these coordinates, then the basis vectors from the origin.
      const r = Math.max(2.2, Math.min(4.5, view.unit * 0.12));
      for (const c of coordinates) disc(ctx, s(c), r, color);
      for (const c of SQUARE) disc(ctx, s(c), r + 1.5, colors.noise);
      const origin = s(vec(0, 0));
      for (const [i, c] of [vec(1, 0), vec(0, 1)].entries()) {
        const tip = s(c);
        ctx.strokeStyle = colors.text;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(origin.x, origin.y);
        ctx.lineTo(tip.x, tip.y);
        ctx.stroke();
        label(ctx, i === 0 ? "b₁" : "b₂", add(tip, vec(8, -10)), colors.text, "left", 14);
      }
      disc(ctx, origin, 5, colors.message);

      // Coordinates of the corners of the square, written next to them.
      for (const c of [vec(2, 2), vec(4, 4)]) {
        label(ctx, coordinateLabel(c), add(s(c), vec(10, 12)), colors.noise, "left", 12);
      }
      label(ctx, coordinateLabel(vec(0, 0)), add(origin, vec(-10, 14)), colors.message, "right", 12);

      const caption =
        position === 0
          ? t("c1.private")
          : position === last()
            ? t("c1.public")
            : t("c1.step", { n: Math.ceil(position), total: last() });
      label(ctx, caption, { x: 14, y: 18 }, color);
    },
  );

  const refresh = (): void => {
    const basis = shown();
    stats.textContent = t("c1.stats", {
      angle: formatNumber(angleDeg(basis), 1),
      l1: formatNumber(norm(basis[0]), 1),
      l2: formatNumber(norm(basis[1]), 1),
      area: formatNumber(area(basis), 2),
    });
    slider.value = String(position);
    toggle.textContent = position < last() / 2 ? t("c1.toPublic") : t("c1.toPrivate");
    allButton.textContent = showAll ? t("c1.hideAll") : t("c1.showAll");
    surprise.hidden = !showAll;
    redraw();
  };

  // Walks one elementary move at a time towards `target`.
  const walk = (target: number): void => {
    const run = ++generation;
    const step = (): void => {
      if (run !== generation || position === target) return;
      const from = position;
      const to =
        target > from ? Math.min(target, Math.floor(from) + 1) : Math.max(target, Math.ceil(from) - 1);
      animate(
        STEP_MS,
        (k) => {
          if (run !== generation) return;
          position = from + (to - from) * k;
          refresh();
        },
        () => {
          if (run !== generation) return;
          position = to;
          refresh();
          step();
        },
      );
    };
    step();
  };

  slider.addEventListener("input", () => {
    generation++;
    position = Number(slider.value);
    refresh();
  });
  toggle.addEventListener("click", () => {
    walk(position < last() / 2 ? last() : 0);
  });
  allButton.addEventListener("click", () => {
    showAll = !showAll;
    refresh();
  });
  byId("c1-new").addEventListener("click", newKeys);
  onKeysChange(() => {
    rebuild();
    refresh();
  });
  onLangChange(refresh);
  rebuild();
  refresh();
}
