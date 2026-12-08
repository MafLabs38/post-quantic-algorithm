// Chapter 2: a message is a lattice point, the ciphertext is that point plus noise. Bob rounds with the good basis,
// Eve with the bad one; the coloured cells show what each one maps back to the message.

import { type Basis, type Vec, add, babai, norm, samePoint, scale, sub, vec } from "../lattice";
import {
  type Stage,
  type View,
  alpha,
  arrow,
  colors,
  createStage,
  disc,
  label,
  ring,
  roundingCell,
  toScreen,
  toWorld,
} from "../draw";
import { keys, onKeysChange } from "../keys";
import { formatNumber, onLangChange, t } from "../i18n";
import { gaussian } from "../random";
import { drawLatticePoints } from "../view";
import { byId } from "../dom";

const SIGMAS = Array.from({ length: 41 }, (_, i) => i * 0.02);
const TRIALS = 400;
const GRAB_RADIUS = 28;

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

export function setupNoise(): void {
  const canvas = byId<HTMLCanvasElement>("c2-canvas");
  const slider = byId<HTMLInputElement>("c2-noise");
  const bobVerdict = byId("c2-bob");
  const eveVerdict = byId("c2-eve");

  let message = vec(0, 0);
  let z = vec(gaussian(), gaussian()); // the noise direction, as a standard normal sample
  let sigma = Number(slider.value);
  let curves = successCurves(keys().privateBasis, keys().publicBasis);
  let view: View = { cx: 0, cy: 0, unit: 1 };
  let dragging = false;

  const cipher = (): Vec => add(message, scale(z, sigma));

  const drawScene = (stage: Stage): void => {
    const { ctx } = stage;
    const { privateBasis, publicBasis } = keys();
    view = { cx: stage.width / 2, cy: stage.height / 2, unit: Math.min(stage.width, stage.height) / 6.5 };
    const c = cipher();
    const bob = babai(privateBasis, c);
    const eve = babai(publicBasis, c);

    roundingCell(ctx, view, publicBasis, message, alpha(colors.eve, 0.2), alpha(colors.eve, 0.9));
    roundingCell(ctx, view, privateBasis, message, alpha(colors.bob, 0.22), alpha(colors.bob, 0.9));
    drawLatticePoints(stage, view, privateBasis, colors.point);

    const cs = toScreen(view, c);
    const ms = toScreen(view, message);
    const bs = toScreen(view, bob);
    const es = toScreen(view, eve);

    ctx.setLineDash([5, 5]);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = colors.bob;
    ctx.beginPath();
    ctx.moveTo(cs.x, cs.y);
    ctx.lineTo(bs.x, bs.y);
    ctx.stroke();
    ctx.setLineDash([]);

    const inside = es.x > 8 && es.x < stage.width - 8 && es.y > 8 && es.y < stage.height - 8;
    if (inside) {
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = colors.eve;
      ctx.beginPath();
      ctx.moveTo(cs.x, cs.y);
      ctx.lineTo(es.x, es.y);
      ctx.stroke();
      ctx.setLineDash([]);
      ring(ctx, es, 11, colors.eve, 2.5);
      label(ctx, "Ève", vec(es.x + 14, es.y + 14), colors.eve);
    } else {
      // Eve's guess is off the stage: an arrow at the edge points to it.
      const d = sub(es, cs);
      const tMax = Math.min(
        d.x > 0 ? (stage.width - 18 - cs.x) / d.x : d.x < 0 ? (18 - cs.x) / d.x : Infinity,
        d.y > 0 ? (stage.height - 18 - cs.y) / d.y : d.y < 0 ? (18 - cs.y) / d.y : Infinity,
      );
      const edge = add(cs, scale(d, Math.max(0, tMax)));
      arrow(ctx, add(cs, scale(sub(edge, cs), 0.55)), edge, colors.eve, 2.5);
      label(
        ctx,
        t("c2.eveFar"),
        vec(edge.x, edge.y + (edge.y < stage.height / 2 ? 16 : -16)),
        colors.eve,
        "center",
      );
    }

    // The labels move away from each other along the noise, so they never overlap.
    const away = sub(cs, ms);
    const dir = norm(away) > 1 ? scale(away, 1 / norm(away)) : vec(0.7, -0.7);
    ring(ctx, bs, 15, colors.bob, 2.5);
    label(ctx, "Bob", add(bs, scale(vec(-dir.y, dir.x), 30)), colors.bob, "center");
    disc(ctx, ms, 6, colors.message);
    label(ctx, t("c2.message"), sub(ms, scale(dir, 26)), colors.message, "center");
    disc(ctx, cs, dragging ? 9 : 7.5, colors.noise);
    ring(ctx, cs, dragging ? 15 : 12, alpha(colors.noise, 0.45), 2);
    label(ctx, t("c2.cipher"), add(cs, scale(dir, 30)), colors.noise, "center");
  };

  const redraw = createStage(canvas, (w) => Math.min(480, Math.max(300, w * 0.6)), drawScene);

  const chartCanvas = byId<HTMLCanvasElement>("c2-chart");
  const redrawChart = createStage(
    chartCanvas,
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

  const refresh = (): void => {
    const { privateBasis, publicBasis } = keys();
    const c = cipher();
    const bobOk = samePoint(babai(privateBasis, c), message);
    const eveGuess = babai(publicBasis, c);
    const eveOk = samePoint(eveGuess, message);
    bobVerdict.textContent = bobOk ? t("c2.bobOk") : t("c2.bobKo");
    bobVerdict.classList.toggle("ko", !bobOk);
    eveVerdict.textContent = eveOk
      ? t("c2.eveOk")
      : t("c2.eveKo", { d: formatNumber(norm(sub(eveGuess, message))) });
    eveVerdict.classList.toggle("ko", !eveOk);
    redraw();
    redrawChart();
  };

  const pointerWorld = (event: PointerEvent): Vec => {
    const rect = canvas.getBoundingClientRect();
    return toWorld(view, vec(event.clientX - rect.left, event.clientY - rect.top));
  };

  canvas.addEventListener("pointerdown", (event) => {
    const p = pointerWorld(event);
    if (norm(sub(p, cipher())) * view.unit <= GRAB_RADIUS) {
      dragging = true;
      canvas.setPointerCapture(event.pointerId);
    } else {
      message = babai(keys().privateBasis, p);
      z = vec(gaussian(), gaussian());
    }
    refresh();
  });
  canvas.addEventListener("pointermove", (event) => {
    if (!dragging) return;
    z = scale(sub(pointerWorld(event), message), 1 / Math.max(sigma, 0.01));
    if (sigma < 0.01) {
      sigma = 0.01;
      slider.value = String(sigma);
    }
    refresh();
  });
  const stopDrag = (): void => {
    if (!dragging) return;
    dragging = false;
    refresh();
  };
  canvas.addEventListener("pointerup", stopDrag);
  canvas.addEventListener("pointercancel", stopDrag);

  slider.addEventListener("input", () => {
    sigma = Number(slider.value);
    refresh();
  });
  byId("c2-reroll").addEventListener("click", () => {
    z = vec(gaussian(), gaussian());
    refresh();
  });
  onKeysChange((pair) => {
    message = vec(0, 0);
    curves = successCurves(pair.privateBasis, pair.publicBasis);
    refresh();
  });
  onLangChange(refresh);
  refresh();
}
