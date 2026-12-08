// Chapter 2: the same message and the same noise, seen in Bob's frame and in Eve's frame. In a frame, a lattice point
// is drawn at its coordinates in that basis, so each one sees a square grid; what differs is the noise, which Eve's
// change of frame stretches into a needle. The change of frame is animated: every point slides from where it is in
// the world to where its coordinates put it.

import {
  type Basis,
  type Vec,
  add,
  babai,
  combine,
  coordinates,
  forEachPoint,
  lerp,
  norm,
  samePoint,
  scale,
  sub,
  vec,
} from "../lattice";
import {
  type Stage,
  alpha,
  animate,
  arrow,
  colors,
  createStage,
  disc,
  label,
  reducedMotion,
  ring,
} from "../draw";
import { keys, onKeysChange } from "../keys";
import { formatNumber, onLangChange, t, type TextKey } from "../i18n";
import { gaussian } from "../random";
import { byId } from "../dom";

const SIGMAS = Array.from({ length: 41 }, (_, i) => i * 0.02);
const TRIALS = 400;
const CLOUD = 150;
const GRAB_RADIUS = 28;
const CELLS_ACROSS = 7;
const MORPH_MS = 2200;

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
  return vec(c1, c2);
};
const roundVec = (v: Vec): Vec => vec(Math.round(v.x), Math.round(v.y));
const atCoords = (basis: Basis, c: Vec): Vec => combine(basis, c.x, c.y);
const minus = (n: number): string => String(n).replace("-", "−");
const pair = (v: Vec): string => `(${minus(v.x)}, ${minus(v.y)})`;
const normal = (): Vec => vec(gaussian(), gaussian());

interface Panel {
  redraw: () => void;
  refreshText: () => void;
}

export function setupNoise(): void {
  const slider = byId<HTMLInputElement>("c2-noise");
  const replay = byId<HTMLButtonElement>("c2-replay");

  // Not the origin, which is (0, 0) in every frame: elsewhere, the same point has different coordinates for each.
  const startMessage = (): Vec => combine(keys().privateBasis, 2, 1);
  let message = startMessage();
  let z = normal(); // the noise of the ciphertext, as a standard normal sample
  let cloud = Array.from({ length: CLOUD }, normal);
  let sigma = Number(slider.value);
  let morph = reducedMotion() ? 1 : 0; // 0: the world as it is, 1: each one's own frame
  let morphing = false;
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

    /** Where a world point is drawn: its world position, its coordinates in this basis, or in between. */
    const place = (w: Vec): Vec => lerp(w, coords(basis(), w), morph);
    const toScreen = (w: Vec): Vec => {
      const p = sub(place(w), place(message));
      return vec(centre.x + p.x * unit, centre.y - p.y * unit);
    };

    const draw = (stage: Stage): void => {
      const { ctx, width, height } = stage;
      const b = basis();
      unit = Math.min(width, height) / CELLS_ACROSS;
      centre = vec(width / 2, height / 2);
      const m = roundVec(coords(b, message));
      const reach = Math.ceil(Math.max(width, height) / 2 / unit) + 1;

      // Grid lines of this basis around the message (square once in the frame).
      ctx.strokeStyle = alpha(color, 0.28);
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let k = -reach; k <= reach; k++) {
        for (const [from, to] of [
          [vec(m.x + k, m.y - reach), vec(m.x + k, m.y + reach)],
          [vec(m.x - reach, m.y + k), vec(m.x + reach, m.y + k)],
        ] as const) {
          const a = toScreen(atCoords(b, from));
          const c = toScreen(atCoords(b, to));
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(c.x, c.y);
        }
      }
      ctx.stroke();

      // Lattice points: the ones near the message in this frame, and the ones near it in the world.
      const seen = new Set<string>();
      const dot = (w: Vec): void => {
        const key = pair(roundVec(coords(keys().privateBasis, w)));
        if (seen.has(key)) return;
        seen.add(key);
        const s = toScreen(w);
        if (s.x > -6 && s.x < width + 6 && s.y > -6 && s.y < height + 6) disc(ctx, s, 3, colors.point);
      };
      for (let i = -reach; i <= reach; i++) {
        for (let j = -reach; j <= reach; j++) dot(atCoords(b, vec(m.x + i, m.y + j)));
      }
      forEachPoint(
        keys().privateBasis,
        message.x - reach,
        message.x + reach,
        message.y - reach,
        message.y + reach,
        dot,
      );

      // Rounding cell: every point that rounds back to the message in this basis.
      const corners = [vec(-0.5, -0.5), vec(0.5, -0.5), vec(0.5, 0.5), vec(-0.5, 0.5)].map((d) =>
        toScreen(atCoords(b, add(m, d))),
      );
      ctx.beginPath();
      corners.forEach((c, i) => {
        if (i === 0) ctx.moveTo(c.x, c.y);
        else ctx.lineTo(c.x, c.y);
      });
      ctx.closePath();
      ctx.fillStyle = alpha(color, 0.22);
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // The basis vectors, drawn from the message: they become the unit axes of the frame.
      const ms = toScreen(message);
      b.forEach((v, i) => {
        const tip = toScreen(add(message, v));
        arrow(ctx, ms, tip, alpha(color, 0.9), 2.5);
        label(ctx, i === 0 ? "b₁" : "b₂", vec(tip.x + 8, tip.y - 8), color, "left", 13);
      });

      // The noise: 150 draws, then the ciphertext and where it rounds to.
      for (const n of cloud) disc(ctx, toScreen(add(message, scale(n, sigma))), 2, alpha(colors.noise, 0.4));
      const c = cipher();
      const cs = toScreen(c);
      const rs = toScreen(atCoords(b, roundVec(coords(b, c))));
      const inside = rs.x > 10 && rs.x < width - 10 && rs.y > 10 && rs.y < height - 10;
      if (inside) {
        ctx.setLineDash([5, 5]);
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(cs.x, cs.y);
        ctx.lineTo(rs.x, rs.y);
        ctx.stroke();
        ctx.setLineDash([]);
        ring(ctx, rs, 14, color, 2.5);
      } else {
        // The rounded point is off the panel: an arrow at the edge points to it.
        const d = sub(rs, cs);
        const tMax = Math.min(
          d.x > 0 ? (width - 16 - cs.x) / d.x : d.x < 0 ? (16 - cs.x) / d.x : Infinity,
          d.y > 0 ? (height - 16 - cs.y) / d.y : d.y < 0 ? (16 - cs.y) / d.y : Infinity,
        );
        const edge = add(cs, scale(d, Math.max(0, tMax)));
        arrow(ctx, add(cs, scale(sub(edge, cs), 0.55)), edge, color, 2.5);
      }

      const away = sub(cs, ms);
      const dir = norm(away) > 1 ? scale(away, 1 / norm(away)) : vec(0.7, -0.7);
      disc(ctx, ms, 6, colors.message);
      label(ctx, t("c2.message"), sub(ms, scale(dir, 24)), colors.message, "center", 12);
      disc(ctx, cs, dragging ? 9 : 7, colors.noise);
      ring(ctx, cs, dragging ? 15 : 12, alpha(colors.noise, 0.45), 2);
      label(ctx, t("c2.cipher"), add(cs, scale(dir, 28)), colors.noise, "center", 12);

      const inFrame = morph >= 0.5;
      label(
        ctx,
        inFrame ? t(titleKey) : t("c2.world"),
        vec(12, 16),
        inFrame ? color : colors.text,
        "left",
        13,
      );
      if (morph === 1) {
        const spread = Math.max(
          ...cloud.map((n) => {
            const d = sub(coords(b, add(message, scale(n, sigma))), m);
            return Math.max(Math.abs(d.x), Math.abs(d.y));
          }),
        );
        label(
          ctx,
          t("c2.spread", { n: formatNumber(Math.max(1, spread * 2), 0) }),
          vec(12, height - 14),
          colors.noise,
          "left",
          12,
        );
      }
    };

    const redraw = createStage(canvas, (w) => Math.min(420, Math.max(280, w * 0.82)), draw);

    const refreshText = (): void => {
      const b = basis();
      const m = roundVec(coords(b, message));
      const r = roundVec(coords(b, cipher()));
      const ok = r.x === m.x && r.y === m.y;
      verdict.textContent = `${t(lineKey, { m: pair(m), r: pair(r) })} ${ok ? "✓" : "✗"}`;
      verdict.classList.toggle("ko", !ok);
    };

    const pointerWorld = (event: PointerEvent): Vec => {
      const rect = canvas.getBoundingClientRect();
      const offset = vec(
        (event.clientX - rect.left - centre.x) / unit,
        -(event.clientY - rect.top - centre.y) / unit,
      );
      return atCoords(basis(), add(coords(basis(), message), offset));
    };

    const panel: Panel = { redraw, refreshText };
    canvas.addEventListener("pointerdown", (event) => {
      if (morph < 1) return;
      const rect = canvas.getBoundingClientRect();
      const cs = toScreen(cipher());
      if (norm(sub(vec(event.clientX - rect.left, event.clientY - rect.top), cs)) <= GRAB_RADIUS) {
        dragging = panel;
        canvas.setPointerCapture(event.pointerId);
      } else {
        message = atCoords(basis(), roundVec(coords(basis(), pointerWorld(event))));
        z = normal();
      }
      refresh();
    });
    canvas.addEventListener("pointermove", (event) => {
      if (dragging !== panel) return;
      z = scale(sub(pointerWorld(event), message), 1 / Math.max(sigma, 0.01));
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
    replay.textContent = t("c2.replay");
    replay.disabled = morphing;
    redrawChart();
  }

  const playMorph = (): void => {
    if (morphing) return;
    morphing = true;
    morph = 0;
    refresh();
    window.setTimeout(() => {
      animate(
        MORPH_MS,
        (k) => {
          morph = k;
          for (const panel of panels) panel.redraw();
        },
        () => {
          morph = 1;
          morphing = false;
          refresh();
        },
      );
    }, 700);
  };

  replay.addEventListener("click", playMorph);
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

  // The change of frame plays on its own the first time the chapter comes into view.
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        observer.disconnect();
        if (morph < 1) playMorph();
      }
    },
    { threshold: 0.5 },
  );
  observer.observe(byId("c2-bob-canvas"));
  refresh();
}
