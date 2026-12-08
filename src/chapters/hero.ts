// The header background: the lattice, its good grid, the razor-thin lines of the public basis fading in and out,
// and a noisy point circling the message. Paused off-screen and drawn once when motion is reduced.

import { type Basis, rotate, scale, vec } from "../lattice";
import {
  alpha,
  colors,
  createStage,
  disc,
  gridLines,
  reducedMotion,
  ring,
  toScreen,
  type View,
} from "../draw";
import { keys } from "../keys";
import { drawLatticePoints } from "../view";
import { byId } from "../dom";

export function setupHero(): void {
  const canvas = byId<HTMLCanvasElement>("hero-canvas");
  let time = 0;

  const redraw = createStage(
    canvas,
    () => canvas.parentElement?.clientHeight ?? 480,
    (stage) => {
      const turn = time * 0.02;
      const { privateBasis, publicBasis } = keys();
      const spin = (b: Basis): Basis => [rotate(b[0], turn), rotate(b[1], turn)];
      const view: View = {
        cx: stage.width * 0.72,
        cy: stage.height * 0.5,
        unit: Math.max(34, Math.min(stage.width, stage.height) / 11),
      };
      const fade = (Math.sin(time * 0.45) + 1) / 2;
      gridLines(stage.ctx, view, stage, spin(privateBasis), alpha(colors.bob, 0.1 * (1 - fade) + 0.03));
      gridLines(stage.ctx, view, stage, spin(publicBasis), alpha(colors.eve, 0.16 * fade));
      drawLatticePoints(stage, view, spin(privateBasis), alpha(colors.point, 0.9));
      const message = toScreen(view, vec(0, 0));
      const noisy = toScreen(view, scale(rotate(vec(0.33, 0), time * 0.9), 1 + 0.25 * Math.sin(time * 2.3)));
      disc(stage.ctx, message, 5, colors.message);
      ring(stage.ctx, noisy, 10, alpha(colors.noise, 0.35));
      disc(stage.ctx, noisy, 5, colors.noise);
    },
  );

  if (reducedMotion()) return;
  let visible = true;
  new IntersectionObserver((entries) => {
    visible = entries.some((entry) => entry.isIntersecting);
  }).observe(canvas);
  let previous = performance.now();
  const loop = (now: number): void => {
    if (visible && now - previous > 33) {
      time += (now - previous) / 1000;
      previous = now;
      redraw();
    } else if (!visible) previous = now;
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
