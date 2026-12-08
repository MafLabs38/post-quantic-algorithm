// Chapter 2: the same noise under two bases. The message is the origin, (0, 0) in every basis. The scene shows the
// points with coordinates −3…3 in the current basis, their grid and the cell around the message; a slider moves from
// Bob's basis to Eve's through the scrambling steps. The noise cloud never moves: the cell gets squashed under it,
// and the draws that leave it turn red.

import {
  type Basis,
  type Vec,
  add,
  applyStep,
  babai,
  combine,
  coordinates,
  lerpBasis,
  norm,
  rotate,
  samePoint,
  scale,
  sub,
  vec,
} from "../lattice";
import { type Stage, alpha, animate, colors, createStage, disc, label, mix, ring } from "../draw";
import { keys, onKeysChange } from "../keys";
import { formatNumber, onLangChange, t } from "../i18n";
import { gaussian } from "../random";
import { byId } from "../dom";

const SIGMAS = Array.from({ length: 41 }, (_, i) => i * 0.02);
const TRIALS = 400;
const CLOUD = 150;
const RANGE = 4;
const UNITS_ACROSS = 4.4; // close-up on the message's cell: the cloud and the cell fill the scene
const PLAY_MS = 3200;
const OUT = "#f87171";
const NAMED = 1.6; // the points closer than this to the message get their coordinates written

interface Curves {
  bob: number[];
  eve: number[];
}

/** Monte Carlo: how often each basis rounds a noisy copy of a lattice point back to it, for each noise level. */
function successCurves(privateBasis: Basis, publicBasis: Basis): Curves {
  const origin = vec(0, 0);
  const bob: number[] = [];
  const eve: number[] = [];
  for (const sigma of SIGMAS) {
    let okBob = 0;
    let okEve = 0;
    for (let i = 0; i < TRIALS; i++) {
      const c = vec(gaussian() * sigma, gaussian() * sigma);
      if (samePoint(babai(privateBasis, c), origin)) okBob++;
      if (samePoint(babai(publicBasis, c), origin)) okEve++;
    }
    bob.push(okBob / TRIALS);
    eve.push(okEve / TRIALS);
  }
  return { bob, eve };
}

const minus = (n: number): string => String(n).replace("-", "−");
const roundedCoordinates = (basis: Basis, w: Vec): Vec => {
  const [c1, c2] = coordinates(basis, w);
  return vec(Math.round(c1), Math.round(c2));
};
const normal = (): Vec => vec(gaussian(), gaussian());
const ORIGIN = vec(0, 0);
const DEFAULT_SIGMA = 0.2;

/** A small noise, at the default level, that Bob rounds away and Eve does not: the scene opens on the contrast. */
function demoNoise(privateBasis: Basis, publicBasis: Basis): Vec {
  let best: Vec | null = null;
  for (let i = 0; i < 400; i++) {
    const n = normal();
    const w = scale(n, DEFAULT_SIGMA);
    const fools = samePoint(babai(privateBasis, w), ORIGIN) && !samePoint(babai(publicBasis, w), ORIGIN);
    if (fools && (best === null || norm(n) < norm(best))) best = n;
  }
  return best ?? vec(0.9, 0.6);
}

export function setupNoise(): void {
  const canvas = byId<HTMLCanvasElement>("c2-canvas");
  const basisSlider = byId<HTMLInputElement>("c2-basis");
  const noiseSlider = byId<HTMLInputElement>("c2-noise");
  const play = byId<HTMLButtonElement>("c2-play");
  const verdict = byId("c2-verdict");

  let states: Basis[] = [];
  let position = 0; // 0 = Bob's basis, states.length - 1 = Eve's
  let z = vec(0.9, 0.6); // the ciphertext's noise, as a standard normal sample (chosen in rebuild)
  let cloud = Array.from({ length: CLOUD }, normal);
  let sigma = Number(noiseSlider.value);
  let curves = successCurves(keys().privateBasis, keys().publicBasis);
  let generation = 0;
  let dragging = false;
  let unit = 1;
  let centre = vec(0, 0);
  let turn = 0; // the camera turns with Bob's first vector: his grid stands upright, Eve's visibly leans

  const rebuild = (): void => {
    const pair = keys();
    states = [pair.privateBasis];
    for (const step of pair.steps) states.push(applyStep(states[states.length - 1] as Basis, step));
    z = demoNoise(pair.privateBasis, pair.publicBasis);
    basisSlider.max = String(states.length - 1);
    turn = Math.atan2(pair.privateBasis[0].y, pair.privateBasis[0].x);
    position = 0;
    generation++;
  };
  const last = (): number => states.length - 1;
  const shown = (): Basis => {
    const p = Math.min(Math.max(position, 0), last());
    const i = Math.min(Math.floor(p), last() - 1);
    return lerpBasis(states[i] as Basis, states[i + 1] as Basis, p - i);
  };
  const cipher = (): Vec => scale(z, sigma);
  const toScreen = (w: Vec): Vec => {
    const r = rotate(w, -turn);
    return vec(centre.x + r.x * unit, centre.y - r.y * unit);
  };
  const toWorld = (s: Vec): Vec => rotate(vec((s.x - centre.x) / unit, (centre.y - s.y) / unit), turn);
  const inCell = (basis: Basis, w: Vec): boolean => samePoint(babai(basis, w), ORIGIN);
  const color = (): string => mix(colors.bob, colors.eve, position / last());

  const draw = (stage: Stage): void => {
    const { ctx, width, height } = stage;
    const b = shown();
    const tint = color();
    unit = Math.min(width / (UNITS_ACROSS - 1), height / UNITS_ACROSS);
    centre = vec(width / 2, height / 2);
    const at = (c: Vec): Vec => toScreen(combine(b, c.x, c.y));

    // The grid of coordinates −3…3 in this basis, and its points at the intersections.
    ctx.strokeStyle = alpha(tint, 0.55);
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    for (let k = -RANGE; k <= RANGE; k++) {
      for (const [from, to] of [
        [vec(k, -RANGE), vec(k, RANGE)],
        [vec(-RANGE, k), vec(RANGE, k)],
      ] as const) {
        const p = at(from);
        const q = at(to);
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(q.x, q.y);
      }
    }
    ctx.stroke();

    // The message's cell: every point whose coordinates round to (0, 0).
    ctx.beginPath();
    [vec(-0.5, -0.5), vec(0.5, -0.5), vec(0.5, 0.5), vec(-0.5, 0.5)].forEach((c, i) => {
      const p = at(c);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.closePath();
    ctx.fillStyle = alpha(tint, 0.3);
    ctx.fill();
    ctx.strokeStyle = tint;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // The points, and the name each nearby one bears in this basis: the same dot is not called the same.
    const settled = Number.isInteger(position);
    for (let i = -RANGE; i <= RANGE; i++) {
      for (let j = -RANGE; j <= RANGE; j++) {
        const p = combine(b, i, j);
        disc(ctx, toScreen(p), 5, tint);
        if (settled && (i !== 0 || j !== 0) && norm(p) < NAMED) {
          label(ctx, `(${minus(i)}, ${minus(j)})`, add(toScreen(p), vec(0, 19)), tint, "center", 13);
        }
      }
    }

    // The basis vectors from the message.
    const origin = toScreen(ORIGIN);
    b.forEach((v, i) => {
      const tip = toScreen(v);
      ctx.strokeStyle = colors.text;
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(origin.x, origin.y);
      ctx.lineTo(tip.x, tip.y);
      ctx.stroke();
      // Written at the middle of the vector, off to its side, away from the names of the points.
      const along = sub(tip, origin);
      const side = scale(vec(-along.y, along.x), (i === 0 ? -14 : 14) / Math.max(norm(along), 1));
      label(ctx, i === 0 ? "b₁" : "b₂", add(add(origin, scale(along, 0.5)), side), colors.text, "center", 14);
    });

    // The noise cloud: yellow inside the cell, red outside.
    let inside = 0;
    for (const n of cloud) {
      const w = scale(n, sigma);
      const ok = inCell(b, w);
      if (ok) inside++;
      disc(ctx, toScreen(w), 3.2, ok ? alpha(colors.noise, 0.85) : alpha(OUT, 0.75));
    }

    // The message, the ciphertext and the point it rounds to.
    disc(ctx, origin, 7, colors.message);
    const c = cipher();
    const cs = toScreen(c);
    const decoded = babai(b, c);
    const ok = samePoint(decoded, ORIGIN);
    if (!ok) {
      const ds = toScreen(decoded);
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = OUT;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cs.x, cs.y);
      ctx.lineTo(ds.x, ds.y);
      ctx.stroke();
      ctx.setLineDash([]);
      ring(ctx, ds, 13, OUT, 2.5);
      if (!settled || norm(decoded) >= NAMED) {
        const r = roundedCoordinates(b, c);
        label(ctx, `(${minus(r.x)}, ${minus(r.y)})`, add(ds, vec(0, 19)), OUT, "center", 13);
      }
    }
    disc(ctx, cs, dragging ? 10 : 8, ok ? colors.noise : OUT);
    ring(ctx, cs, dragging ? 16 : 13, alpha(colors.text, 0.6), 2);
    label(ctx, t("c2.cipher"), add(cs, vec(14, 16)), ok ? colors.noise : OUT, "left", 12);
    label(ctx, t("c2.message"), add(origin, vec(-12, -16)), colors.message, "right", 12);

    // Which basis, and the score.
    const caption =
      position === 0
        ? t("c2.withBob")
        : position === last()
          ? t("c2.withEve")
          : t("c2.withStep", { n: Math.ceil(position), total: last() });
    label(ctx, caption, vec(14, 20), tint, "left", 15);
    const narrow = width < 560; // on a phone the score goes under the caption
    label(
      ctx,
      t("c2.inCell", { n: inside }),
      vec(narrow ? 14 : width - 14, narrow ? 44 : 20),
      colors.noise,
      narrow ? "left" : "right",
      18,
    );
  };

  const redraw = createStage(canvas, (w) => Math.min(560, Math.max(420, w * 0.66)), draw);

  const redrawChart = createStage(
    byId<HTMLCanvasElement>("c2-chart"),
    (w) => Math.min(240, Math.max(170, w * 0.32)),
    (stage) => {
      const { ctx, width, height } = stage;
      const left = 40;
      const right = 12;
      const top = 26;
      const bottom = 26;
      const x = (s: number): number => left + (s / 0.8) * (width - left - right);
      const y = (p: number): number => top + (1 - p) * (height - top - bottom);
      ctx.strokeStyle = "rgba(139, 147, 167, 0.25)";
      ctx.lineWidth = 1;
      ctx.font = "12px system-ui, sans-serif";
      ctx.fillStyle = colors.muted;
      ctx.textBaseline = "middle";
      for (const p of [0, 0.5, 1]) {
        ctx.beginPath();
        ctx.moveTo(left, y(p));
        ctx.lineTo(width - right, y(p));
        ctx.stroke();
        ctx.textAlign = "right";
        ctx.fillText(`${p * 100}%`, left - 6, y(p));
      }
      ctx.textAlign = "center";
      for (const s of [0, 0.2, 0.4, 0.6, 0.8]) ctx.fillText(formatNumber(s), x(s), height - 10);
      const line = (values: number[], c: string): void => {
        ctx.strokeStyle = c;
        ctx.lineWidth = 2.5;
        ctx.lineJoin = "round";
        ctx.beginPath();
        values.forEach((v, i) => {
          const px = x(SIGMAS[i] ?? 0);
          if (i === 0) ctx.moveTo(px, y(v));
          else ctx.lineTo(px, y(v));
        });
        ctx.stroke();
      };
      line(curves.eve, colors.eve);
      line(curves.bob, colors.bob);
      ctx.strokeStyle = alpha(colors.noise, 0.8);
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(x(sigma), top - 6);
      ctx.lineTo(x(sigma), height - bottom);
      ctx.stroke();
      ctx.setLineDash([]);
      label(ctx, t("c2.chartBob"), vec(width - right, 10), colors.bob, "right", 12);
      ctx.font = "600 12px system-ui, sans-serif";
      const bobWidth = ctx.measureText(t("c2.chartBob")).width;
      label(ctx, t("c2.chartEve"), vec(width - right - bobWidth - 16, 10), colors.eve, "right", 12);
    },
  );

  function refresh(): void {
    const b = shown();
    const c = cipher();
    const ok = samePoint(babai(b, c), ORIGIN);
    const r = roundedCoordinates(b, c);
    const who =
      position === 0
        ? t("c2.withBob")
        : position === last()
          ? t("c2.withEve")
          : t("c2.withStep", { n: Math.ceil(position), total: last() });
    verdict.textContent = t("c2.verdict", {
      who,
      n: cloud.filter((n) => inCell(b, scale(n, sigma))).length,
      r: `(${minus(r.x)}, ${minus(r.y)})`,
      ok: ok ? "✓" : "✗",
    });
    verdict.className = `verdict ${ok ? "bob" : "eve ko"}`;
    verdict.style.color = color();
    basisSlider.value = String(position);
    play.textContent = position < last() / 2 ? t("c2.toEve") : t("c2.toBob");
    redraw();
    redrawChart();
  }

  const glide = (target: number): void => {
    const run = ++generation;
    const from = position;
    animate(PLAY_MS * (Math.abs(target - from) / Math.max(last(), 1)), (k) => {
      if (run !== generation) return;
      position = from + (target - from) * k;
      refresh();
    });
  };

  const pointer = (event: PointerEvent): Vec => {
    const rect = canvas.getBoundingClientRect();
    return toWorld(vec(event.clientX - rect.left, event.clientY - rect.top));
  };
  canvas.addEventListener("pointerdown", (event) => {
    dragging = true;
    canvas.setPointerCapture(event.pointerId);
    z = scale(pointer(event), 1 / Math.max(sigma, 0.01));
    refresh();
  });
  canvas.addEventListener("pointermove", (event) => {
    if (!dragging) return;
    z = scale(pointer(event), 1 / Math.max(sigma, 0.01));
    refresh();
  });
  const stop = (): void => {
    dragging = false;
    refresh();
  };
  canvas.addEventListener("pointerup", stop);
  canvas.addEventListener("pointercancel", stop);

  basisSlider.addEventListener("input", () => {
    generation++;
    position = Number(basisSlider.value);
    refresh();
  });
  noiseSlider.addEventListener("input", () => {
    sigma = Math.max(Number(noiseSlider.value), 0.001);
    refresh();
  });
  play.addEventListener("click", () => {
    glide(position < last() / 2 ? last() : 0);
  });
  byId("c2-reroll").addEventListener("click", () => {
    z = normal();
    cloud = Array.from({ length: CLOUD }, normal);
    refresh();
  });
  onKeysChange((pair) => {
    rebuild();
    curves = successCurves(pair.privateBasis, pair.publicBasis);
    refresh();
  });
  onLangChange(refresh);

  // The first time the scene comes into view, it glides from Bob's basis to Eve's on its own.
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        observer.disconnect();
        window.setTimeout(() => {
          if (position === 0) glide(last());
        }, 900);
      }
    },
    { threshold: 0.6 },
  );
  observer.observe(canvas);
  rebuild();
  refresh();
}
