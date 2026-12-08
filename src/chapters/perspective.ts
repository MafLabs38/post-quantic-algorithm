// Chapter 1: one lattice, two bases. The good basis turns into the bad one through elementary moves, animated one
// at a time, while the lattice points stay exactly where they are.

import { type Basis, angleDeg, applyStep, area, lerpBasis, norm } from "../lattice";
import { animate, colors, createStage, gridLines, alpha, label, mix } from "../draw";
import { keys, newKeys, onKeysChange } from "../keys";
import { formatNumber, onLangChange, t } from "../i18n";
import { drawBasis, drawLatticePoints, frameBases } from "../view";
import { byId } from "../dom";

const STEP_MS = 520;

export function setupPerspective(): void {
  const canvas = byId<HTMLCanvasElement>("c1-canvas");
  const toggle = byId<HTMLButtonElement>("c1-toggle");
  const stats = byId("c1-stats");

  let states: Basis[] = [];
  let position = 0; // 0 = private basis, states.length - 1 = public basis, fractions while animating
  let target = 0;
  let busy = false;
  let generation = 0; // bumped by a new key: an animation of the old key stops

  const rebuild = (): void => {
    const pair = keys();
    states = [pair.privateBasis];
    for (const step of pair.steps) states.push(applyStep(states[states.length - 1] as Basis, step));
    position = 0;
    target = 0;
    busy = false;
    generation++;
  };

  const last = (): number => states.length - 1;
  const shown = (): Basis => {
    const i = Math.min(Math.floor(position), last() - 1);
    return lerpBasis(states[i] as Basis, states[i + 1] as Basis, position - i);
  };

  const redraw = createStage(
    canvas,
    (w) => Math.min(520, Math.max(300, w * 0.62)),
    (stage) => {
      const basis = shown();
      const view = frameBases(stage, states);
      const color = mix(colors.bob, colors.eve, position / last());
      gridLines(stage.ctx, view, stage, basis, alpha(color, 0.22));
      drawLatticePoints(stage, view, keys().privateBasis, colors.point);
      drawBasis(stage, view, basis, color);
      const caption =
        position === 0
          ? t("c1.private")
          : position === last()
            ? t("c1.public")
            : t("c1.step", { n: Math.ceil(position), total: last() });
      label(stage.ctx, caption, { x: 14, y: 18 }, color);
    },
  );

  const refreshText = (): void => {
    const basis = shown();
    stats.textContent = t("c1.stats", {
      angle: formatNumber(angleDeg(basis), 1),
      l1: formatNumber(norm(basis[0]), 1),
      l2: formatNumber(norm(basis[1]), 1),
      area: formatNumber(area(basis), 2),
    });
    toggle.textContent = target === 0 ? t("c1.toPublic") : t("c1.toPrivate");
  };

  const refresh = (): void => {
    refreshText();
    redraw();
  };

  // Walks one elementary move at a time towards `target`.
  const walk = (): void => {
    if (position === target) {
      busy = false;
      refresh();
      return;
    }
    busy = true;
    const run = generation;
    const from = position;
    const to = from + Math.sign(target - from);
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
        walk();
      },
    );
  };

  toggle.addEventListener("click", () => {
    target = target === 0 ? last() : 0;
    refreshText();
    if (!busy) walk();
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
