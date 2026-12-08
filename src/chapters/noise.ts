// Chapter 2: the same world in two panels, the same lattice points, the same message and the same noise. Each panel
// cuts the plane into cells with its owner's basis, every lattice point at the centre of its cell: squares for Bob,
// long thin blades for Eve. Decrypting is finding which cell the ciphertext falls in (Babai's rounding).

import {
  type Basis,
  type Vec,
  add,
  area,
  babai,
  combine,
  coordinates,
  forEachPoint,
  norm,
  samePoint,
  scale,
  sub,
  vec,
} from "../lattice";
import { type Stage, alpha, arrow, colors, createStage, disc, label, ring } from "../draw";
import { keys, onKeysChange } from "../keys";
import { formatNumber, onLangChange, t, type TextKey } from "../i18n";
import { gaussian } from "../random";
import { byId } from "../dom";

const SIGMAS = Array.from({ length: 41 }, (_, i) => i * 0.02);
const TRIALS = 400;
const CLOUD = 150;
const GRAB_RADIUS = 28;
const UNITS_ACROSS = 7;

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

const coords = (basis: Basis, w: Vec): Vec => {
  const [c1, c2] = coordinates(basis, w);
  return vec(Math.round(c1), Math.round(c2));
};
const minus = (n: number): string => String(n).replace("-", "−");
const pair = (v: Vec): string => `(${minus(v.x)}, ${minus(v.y)})`;
const normal = (): Vec => vec(gaussian(), gaussian());
const CORNERS = [vec(-0.5, -0.5), vec(0.5, -0.5), vec(0.5, 0.5), vec(-0.5, 0.5)];

interface Panel {
  redraw: () => void;
  refreshText: () => void;
}

export function setupNoise(): void {
  const slider = byId<HTMLInputElement>("c2-noise");

  // Not the origin, which is (0, 0) in every basis: elsewhere, the same point has different coordinates for each.
  const startMessage = (): Vec => combine(keys().privateBasis, 2, 1);
  let message = startMessage();
  let z = normal(); // the noise of the ciphertext, as a standard normal sample
  let cloud = Array.from({ length: CLOUD }, normal);
  let sigma = Number(slider.value);
  let curves = successCurves(keys().privateBasis, keys().publicBasis);
  let dragging: Panel | null = null;

  const cipher = (): Vec => add(message, scale(z, sigma));

  function makePanel(
    canvasId: string,
    verdictId: string,
    basis: () => Basis,
    color: string,
    titleKey: TextKey,
    lineKey: TextKey,
  ): Panel {
    const canvas = byId<HTMLCanvasElement>(canvasId);
    const verdict = byId(verdictId);
    let unit = 1;
    let centre = vec(0, 0);

    // The same camera in both panels: centred on the message, in world units.
    const toScreen = (w: Vec): Vec =>
      vec(centre.x + (w.x - message.x) * unit, centre.y - (w.y - message.y) * unit);
    const toWorld = (s: Vec): Vec =>
      vec(message.x + (s.x - centre.x) / unit, message.y - (s.y - centre.y) / unit);

    /** The cell of a lattice point: the point ± ½b1 ± ½b2, everything that rounds to it in this basis. */
    const cellPath = (ctx: CanvasRenderingContext2D, b: Basis, point: Vec): void => {
      ctx.beginPath();
      CORNERS.forEach((d, i) => {
        const s = toScreen(add(point, combine(b, d.x, d.y)));
        if (i === 0) ctx.moveTo(s.x, s.y);
        else ctx.lineTo(s.x, s.y);
      });
      ctx.closePath();
    };

    const draw = (stage: Stage): void => {
      const { ctx, width, height } = stage;
      const b = basis();
      const good = keys().privateBasis;
      unit = Math.min(width, height) / UNITS_ACROSS;
      centre = vec(width / 2, height / 2);
      const viewRadius = Math.hypot(width, height) / 2 / unit;
      const cellReach = (norm(b[0]) + norm(b[1])) / 2;

      // The tiling: every lattice point whose cell can reach the panel, as a checkerboard of this basis's cells. Every
      // cell has the same area, so a long cell is a thin one: below a few pixels of width, only the fill shows.
      const r = viewRadius + cellReach + 1;
      const thinPixels = (area(b) / Math.max(norm(b[0]), norm(b[1]))) * unit;
      const edges = thinPixels > 12;
      ctx.lineWidth = 1;
      forEachPoint(good, message.x - r, message.x + r, message.y - r, message.y + r, (p) => {
        const k = coords(b, p);
        cellPath(ctx, b, p);
        ctx.fillStyle = alpha(color, (k.x + k.y) % 2 === 0 ? (edges ? 0.13 : 0.24) : 0.03);
        ctx.fill();
        if (edges) {
          ctx.strokeStyle = alpha(color, 0.35);
          ctx.stroke();
        }
      });

      // The message's cell, and the cell the ciphertext falls in (the same one when decryption works).
      const c = cipher();
      const decoded = babai(b, c);
      const ok = samePoint(decoded, message);
      cellPath(ctx, b, message);
      ctx.fillStyle = alpha(color, 0.38);
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = color;
      ctx.stroke();
      if (!ok) {
        cellPath(ctx, b, decoded);
        ctx.fillStyle = alpha(colors.noise, 0.18);
        ctx.fill();
        ctx.setLineDash([6, 4]);
        ctx.strokeStyle = colors.noise;
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // The lattice points: the same in both panels.
      forEachPoint(
        good,
        message.x - viewRadius,
        message.x + viewRadius,
        message.y - viewRadius,
        message.y + viewRadius,
        (p) => {
          disc(ctx, toScreen(p), 3, colors.point);
        },
      );

      // The basis vectors from the message (Eve's run off the panel: they are that long).
      const ms = toScreen(message);
      b.forEach((v, i) => {
        const tip = toScreen(add(message, v));
        arrow(ctx, ms, tip, color, 2.5);
        const at = toScreen(add(message, scale(v, Math.min(1, 1.4 / norm(v)))));
        label(ctx, i === 0 ? "b₁" : "b₂", vec(at.x + 10, at.y - 10), color, "left", 13);
      });

      // The noise: 150 draws, then the ciphertext and the centre of the cell it falls in.
      for (const n of cloud) disc(ctx, toScreen(add(message, scale(n, sigma))), 2, alpha(colors.noise, 0.5));
      const cs = toScreen(c);
      const ds = toScreen(decoded);
      const inside = ds.x > 10 && ds.x < width - 10 && ds.y > 10 && ds.y < height - 10;
      if (inside) {
        ring(ctx, ds, 14, ok ? color : colors.noise, 2.5);
      } else {
        // The centre of that cell is off the panel: an arrow at the edge points to it.
        const d = sub(ds, cs);
        const tMax = Math.min(
          d.x > 0 ? (width - 16 - cs.x) / d.x : d.x < 0 ? (16 - cs.x) / d.x : Infinity,
          d.y > 0 ? (height - 16 - cs.y) / d.y : d.y < 0 ? (16 - cs.y) / d.y : Infinity,
        );
        const edge = add(cs, scale(d, Math.max(0, tMax)));
        arrow(ctx, add(cs, scale(sub(edge, cs), 0.55)), edge, colors.noise, 2.5);
      }

      const away = sub(cs, ms);
      const dir = norm(away) > 1 ? scale(away, 1 / norm(away)) : vec(0.7, -0.7);
      disc(ctx, ms, 6, colors.message);
      label(ctx, t("c2.message"), sub(ms, scale(dir, 24)), colors.message, "center", 12);
      disc(ctx, cs, dragging ? 9 : 7, colors.noise);
      ring(ctx, cs, dragging ? 15 : 12, alpha(colors.noise, 0.45), 2);
      label(ctx, t("c2.cipher"), add(cs, scale(dir, 28)), colors.noise, "center", 12);

      // Size of a cell: its longest diagonal and its thinnest width.
      const length = Math.max(norm(add(b[0], b[1])), norm(sub(b[0], b[1])));
      const thinness = area(b) / Math.max(norm(b[0]), norm(b[1]));
      const inCell = cloud.filter((n) => samePoint(babai(b, add(message, scale(n, sigma))), message)).length;
      label(ctx, t(titleKey), vec(12, 16), color, "left", 13);
      label(
        ctx,
        t("c2.cellSize", { l: formatNumber(length, 1), w: formatNumber(thinness, 2) }),
        vec(12, 34),
        colors.muted,
        "left",
        11.5,
      );
      label(ctx, t("c2.inCell", { n: inCell }), vec(12, height - 14), colors.noise, "left", 12);
    };

    const redraw = createStage(canvas, (w) => Math.min(420, Math.max(280, w * 0.82)), draw);

    const refreshText = (): void => {
      const b = basis();
      const decoded = babai(b, cipher());
      const ok = samePoint(decoded, message);
      verdict.textContent = `${t(lineKey, { m: pair(coords(b, message)), r: pair(coords(b, decoded)) })} ${ok ? "✓" : "✗"}`;
      verdict.classList.toggle("ko", !ok);
    };

    const pointer = (event: PointerEvent): Vec => {
      const rect = canvas.getBoundingClientRect();
      return vec(event.clientX - rect.left, event.clientY - rect.top);
    };

    const panel: Panel = { redraw, refreshText };
    canvas.addEventListener("pointerdown", (event) => {
      const p = pointer(event);
      if (norm(sub(p, toScreen(cipher()))) <= GRAB_RADIUS) {
        dragging = panel;
        canvas.setPointerCapture(event.pointerId);
      } else {
        message = babai(keys().privateBasis, toWorld(p));
        z = normal();
      }
      refresh();
    });
    canvas.addEventListener("pointermove", (event) => {
      if (dragging !== panel) return;
      z = scale(sub(toWorld(pointer(event)), message), 1 / Math.max(sigma, 0.01));
      if (sigma < 0.01) {
        sigma = 0.01;
        slider.value = String(sigma);
      }
      refresh();
    });
    const stop = (): void => {
      if (dragging !== panel) return;
      dragging = null;
      refresh();
    };
    canvas.addEventListener("pointerup", stop);
    canvas.addEventListener("pointercancel", stop);
    return panel;
  }

  const panels = [
    makePanel("c2-bob-canvas", "c2-bob", () => keys().privateBasis, colors.bob, "c2.bobFrame", "c2.bobLine"),
    makePanel("c2-eve-canvas", "c2-eve", () => keys().publicBasis, colors.eve, "c2.eveFrame", "c2.eveLine"),
  ];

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
      const line = (values: number[], color: string): void => {
        ctx.strokeStyle = color;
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
    for (const panel of panels) {
      panel.refreshText();
      panel.redraw();
    }
    redrawChart();
  }

  slider.addEventListener("input", () => {
    sigma = Number(slider.value);
    refresh();
  });
  byId("c2-reroll").addEventListener("click", () => {
    z = normal();
    cloud = Array.from({ length: CLOUD }, normal);
    refresh();
  });
  onKeysChange((pair) => {
    message = startMessage();
    curves = successCurves(pair.privateBasis, pair.publicBasis);
    refresh();
  });
  onLangChange(refresh);
  refresh();
}
