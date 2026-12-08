// Chapter 3: the reader plays Eve and straightens the public basis by hand, or lets Lagrange–Gauss do it; then the
// real-world orders of magnitude say why this does not scale to hundreds of dimensions.

import {
  type Basis,
  type Step,
  angleDeg,
  applyStep,
  gaussStep,
  isReduced,
  lerpBasis,
  norm,
} from "../lattice";
import { animate, colors, createStage, label, mix } from "../draw";
import { keys, onKeysChange } from "../keys";
import { formatNumber, onLangChange, t, type TextKey } from "../i18n";
import { drawBasis, drawLatticePoints, frameBases } from "../view";
import { byId } from "../dom";

const MOVE_MS = 280;
const AUTO_MS = 650;
const SECONDS_PER_YEAR = 3.156e7;
const UNIVERSE_YEARS = 1.38e10;
const OPS_PER_SECOND = 1e18; // a billion machines, a billion operations per second each

// Core-SVP estimates of the Kyber (ML-KEM) round 3 specification, classical cost, in bits.
const LEVELS = [
  { name: "ML‑KEM‑512", bits: 118 },
  { name: "ML‑KEM‑768", bits: 183 },
  { name: "ML‑KEM‑1024", bits: 256 },
] as const;

const stepText = (step: Step): string => {
  const [a, b] = step.target === 0 ? ["b₁", "b₂"] : ["b₂", "b₁"];
  const size = Math.abs(step.k);
  return `${a} ← ${a} ${step.k > 0 ? "+" : "−"} ${size === 1 ? "" : `${size}·`}${b}`;
};

/** Appends text in which "{exp}" becomes a superscript exponent. */
function withExponent(parent: HTMLElement, key: TextKey, exponent: number): void {
  const [before = "", after = ""] = t(key).split("{exp}");
  parent.append(before);
  const sup = document.createElement("sup");
  sup.textContent = String(exponent);
  parent.append(sup, after);
}

function renderCards(container: HTMLElement): void {
  container.replaceChildren();
  const card = (title: string, fill: (body: HTMLElement) => void, highlight = false): void => {
    const el = document.createElement("div");
    el.className = highlight ? "card easy" : "card";
    const h = document.createElement("h4");
    h.textContent = title;
    const body = document.createElement("div");
    fill(body);
    el.append(h, body);
    container.append(el);
  };
  const line = (body: HTMLElement, cls: string): HTMLElement => {
    const p = document.createElement("p");
    p.className = cls;
    body.append(p);
    return p;
  };

  card(
    t("c3.card2d"),
    (body) => {
      line(body, "big").textContent = t("c3.card2dOps");
      line(body, "small").textContent = t("c3.card2dTime");
    },
    true,
  );
  for (const level of LEVELS) {
    card(level.name, (body) => {
      withExponent(line(body, "big"), "c3.ops", level.bits);
      const log10Years =
        level.bits * Math.log10(2) - Math.log10(OPS_PER_SECOND) - Math.log10(SECONDS_PER_YEAR);
      withExponent(line(body, "small"), "c3.years", Math.floor(log10Years));
      const ratio = Math.floor(log10Years - Math.log10(UNIVERSE_YEARS));
      const compare = line(body, "small muted");
      if (ratio < 1) compare.textContent = t("c3.universe");
      else withExponent(compare, "c3.universeTimes", ratio);
    });
  }
}

export function setupAttack(): void {
  const canvas = byId<HTMLCanvasElement>("c3-canvas");
  const stats = byId("c3-stats");
  const meter = byId("c3-meter");
  const win = byId("c3-win");
  const auto = byId<HTMLButtonElement>("c3-auto");
  const undo = byId<HTMLButtonElement>("c3-undo");
  const moveButtons = Array.from(document.querySelectorAll<HTMLButtonElement>("[data-move]"));

  let basis: Basis = keys().publicBasis;
  let shown: Basis = basis;
  let history: Basis[] = [];
  let lastOp = "";
  let busy = false;
  let generation = 0;

  const quality = (): number => Math.min(1, angleDeg(shown) / 60);

  const redraw = createStage(
    canvas,
    (w) => Math.min(520, Math.max(300, w * 0.62)),
    (stage) => {
      const view = frameBases(stage, [keys().publicBasis, shown]);
      drawLatticePoints(stage, view, keys().privateBasis, colors.point);
      const color = mix(colors.eve, colors.bob, quality());
      drawBasis(stage, view, shown, color);
      if (lastOp) label(stage.ctx, lastOp, { x: 14, y: 18 }, color, "left", 14);
    },
  );

  const refresh = (): void => {
    const won = isReduced(basis);
    stats.textContent = `${t("c3.moves", { n: history.length })} · ${t("c3.stats", {
      angle: formatNumber(angleDeg(shown), 1),
      l1: formatNumber(norm(shown[0]), 1),
      l2: formatNumber(norm(shown[1]), 1),
    })}`;
    meter.style.width = `${quality() * 100}%`;
    meter.style.background = mix(colors.eve, colors.bob, quality());
    win.hidden = !won || busy;
    win.textContent = t("c3.win", { n: history.length });
    for (const button of moveButtons) button.disabled = busy || won;
    auto.disabled = busy || won;
    undo.disabled = busy || history.length === 0;
    redraw();
  };

  const move = (step: Step, ms: number, done?: () => void): void => {
    const from = basis;
    const to = applyStep(basis, step);
    const run = generation;
    history.push(from);
    basis = to;
    lastOp = stepText(step);
    busy = true;
    refresh();
    animate(
      ms,
      (k) => {
        if (run !== generation) return;
        shown = lerpBasis(from, to, k);
        redraw();
      },
      () => {
        if (run !== generation) return;
        shown = to;
        busy = false;
        refresh();
        done?.();
      },
    );
  };

  const reset = (): void => {
    generation++;
    basis = keys().publicBasis;
    shown = basis;
    history = [];
    lastOp = "";
    busy = false;
    refresh();
  };

  for (const button of moveButtons) {
    button.addEventListener("click", () => {
      const [target, k] = (button.dataset.move ?? "0,1").split(",").map(Number);
      if (busy) return;
      move({ target: target === 1 ? 1 : 0, k: k ?? 1 }, MOVE_MS);
    });
  }

  const autoStep = (): void => {
    const step = gaussStep(basis);
    if (step) move(step, AUTO_MS, autoStep);
  };
  auto.addEventListener("click", () => {
    if (!busy) autoStep();
  });
  undo.addEventListener("click", () => {
    if (busy) return;
    const previous = history.pop();
    if (!previous) return;
    basis = previous;
    shown = previous;
    lastOp = "";
    refresh();
  });
  byId("c3-reset").addEventListener("click", reset);

  const cards = byId("c3-cards");
  onKeysChange(reset);
  onLangChange(() => {
    renderCards(cards);
    refresh();
  });
  renderCards(cards);
  refresh();
}
