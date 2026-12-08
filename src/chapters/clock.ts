// Chapter 4: a toy Regev/LWE encryption with ML-KEM's modulus q = 3329. Each bit of the reader's message is
// encrypted; Eve sees v (uniform on the clock), Bob sees v − ⟨u, s⟩ (the noise around 0 or around q/2).

import { alpha, colors, createStage, label, reducedMotion, type Stage } from "../draw";
import { onLangChange, t } from "../i18n";
import { random, randomInt } from "../random";
import { byId } from "../dom";

const Q = 3329;
const HALF = Math.round(Q / 2);
const N = 8; // secret length
const M = 24; // public equations
const MAX_BYTES = 32;
const MAX_DOTS = 320;
const BIT_MS = 22;

const mod = (x: number): number => ((x % Q) + Q) % Q;
/** 0 when x is nearer 0 than q/2 on the clock, 1 otherwise. */
const decode = (x: number): 0 | 1 => (x > Q / 4 && x < (3 * Q) / 4 ? 1 : 0);
/** Centered binomial sample in [-2, 2], as ML-KEM draws its secrets. */
const smallSample = (): number => {
  let x = 0;
  for (let i = 0; i < 2; i++) x += (random() < 0.5 ? 1 : 0) - (random() < 0.5 ? 1 : 0);
  return x;
};

interface PublicKey {
  a: number[][];
  b: number[];
}

interface Dot {
  value: number;
  bit: 0 | 1;
}

const sentBits = (bytes: Uint8Array): (0 | 1)[] =>
  Array.from(bytes).flatMap((byte) => Array.from({ length: 8 }, (_, i) => ((byte >> (7 - i)) & 1) as 0 | 1));

const toBytes = (bits: (0 | 1)[]): Uint8Array => {
  const bytes = new Uint8Array(Math.floor(bits.length / 8));
  bytes.forEach((_, i) => {
    let byte = 0;
    for (let j = 0; j < 8; j++) byte = (byte << 1) | (bits[i * 8 + j] ?? 0);
    bytes[i] = byte;
  });
  return bytes;
};

const printable = (bytes: Uint8Array): string =>
  Array.from(bytes, (b) => (b >= 0x21 && b <= 0x7e ? String.fromCharCode(b) : b === 0x20 ? " " : "·")).join(
    "",
  );

export function setupClock(): void {
  const canvas = byId<HTMLCanvasElement>("c4-canvas");
  const form = byId<HTMLFormElement>("c4-form");
  const input = byId<HTMLInputElement>("c4-text");
  const slider = byId<HTMLInputElement>("c4-noise");
  const bobOut = byId("c4-bob");
  const eveOut = byId("c4-eve");
  const last = byId("c4-last");

  const secret = Array.from({ length: N }, smallSample);
  let eta = Number(slider.value);
  let key: PublicKey = makeKey();
  const eveDots: Dot[] = [];
  const bobDots: Dot[] = [];
  let bobBits: (0 | 1)[] = [];
  let eveBits: (0 | 1)[] = [];
  let lastBit: { v: number; w: number; bit: 0 | 1 } | null = null;
  let generation = 0;

  function makeKey(): PublicKey {
    const a = Array.from({ length: M }, () => Array.from({ length: N }, () => randomInt(0, Q - 1)));
    const b = a.map((row) =>
      mod(row.reduce((sum, x, j) => sum + x * (secret[j] ?? 0), 0) + randomInt(-eta, eta)),
    );
    return { a, b };
  }

  const encrypt = (bit: 0 | 1): { u: number[]; v: number } => {
    let rows = key.a.map((_, i) => i).filter(() => random() < 0.5);
    if (rows.length === 0) rows = [0];
    const u = Array.from({ length: N }, (_, j) =>
      mod(rows.reduce((sum, i) => sum + (key.a[i]?.[j] ?? 0), 0)),
    );
    const v = mod(rows.reduce((sum, i) => sum + (key.b[i] ?? 0), 0) + bit * HALF);
    return { u, v };
  };

  const drawClock = (stage: Stage, cx: number, cy: number, r: number, dots: Dot[], bob: boolean): void => {
    const { ctx } = stage;
    const angle = (value: number): number => -Math.PI / 2 + (2 * Math.PI * value) / Q;
    if (bob) {
      // Decision zones: the upper half of the clock decodes to 0, the lower half to 1.
      for (const [from, to, color] of [
        [-Q / 4, Q / 4, colors.bit0],
        [Q / 4, (3 * Q) / 4, colors.bit1],
      ] as const) {
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, r, angle(from), angle(to));
        ctx.closePath();
        ctx.fillStyle = alpha(color, 0.1);
        ctx.fill();
      }
      label(ctx, "0", { x: cx, y: cy - r * 0.45 }, colors.bit0, "center", 22);
      label(ctx, "1", { x: cx, y: cy + r * 0.45 }, colors.bit1, "center", 22);
    }
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(139, 147, 167, 0.5)";
    ctx.lineWidth = 2;
    ctx.stroke();
    for (const [value, text] of [
      [0, "0"],
      [Q / 4, "q/4"],
      [Q / 2, "q/2"],
      [(3 * Q) / 4, "3q/4"],
    ] as const) {
      const a = angle(value);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * (r - 6), cy + Math.sin(a) * (r - 6));
      ctx.lineTo(cx + Math.cos(a) * (r + 6), cy + Math.sin(a) * (r + 6));
      ctx.stroke();
      label(
        ctx,
        text,
        { x: cx + Math.cos(a) * (r + 22), y: cy + Math.sin(a) * (r + 18) },
        colors.muted,
        "center",
        11,
      );
    }
    dots.forEach((dot, i) => {
      const a = angle(dot.value);
      const rr = r * (0.8 + ((i * 37) % 17) / 100);
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = alpha(dot.bit === 0 ? colors.bit0 : colors.bit1, i === dots.length - 1 ? 1 : 0.75);
      ctx.fill();
    });
    const newest = dots[dots.length - 1];
    if (newest) {
      const a = angle(newest.value);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * r * 0.72, cy + Math.sin(a) * r * 0.72);
      ctx.strokeStyle = colors.text;
      ctx.lineWidth = 2.5;
      ctx.lineCap = "round";
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, Math.PI * 2);
    ctx.fillStyle = colors.text;
    ctx.fill();
    const color = bob ? colors.bob : colors.eve;
    label(ctx, t(bob ? "c4.bob" : "c4.eve"), { x: cx, y: cy - r - 54 }, color, "center", 15);
    label(ctx, t(bob ? "c4.bobSub" : "c4.eveSub"), { x: cx, y: cy - r - 35 }, colors.muted, "center", 11.5);
  };

  const wide = (w: number): boolean => w >= 620;
  const redraw = createStage(
    canvas,
    (w) => (wide(w) ? Math.min(420, w * 0.5) : Math.min(2 * w * 0.95, 820)),
    (stage) => {
      if (wide(stage.width)) {
        const r = Math.min(stage.width / 4 - 40, stage.height / 2 - 68);
        const cy = stage.height / 2 + 30;
        drawClock(stage, stage.width / 4, cy, r, eveDots, false);
        drawClock(stage, (3 * stage.width) / 4, cy, r, bobDots, true);
      } else {
        const half = stage.height / 2;
        const r = Math.min(stage.width / 2 - 44, half / 2 - 68);
        drawClock(stage, stage.width / 2, half / 2 + 42, r, eveDots, false);
        drawClock(stage, stage.width / 2, half + half / 2 + 42, r, bobDots, true);
      }
    },
  );

  const refreshText = (): void => {
    bobOut.textContent = new TextDecoder("utf-8", { fatal: false }).decode(toBytes(bobBits));
    eveOut.textContent = printable(toBytes(eveBits));
    last.textContent = lastBit ? t("c4.last", lastBit) : "";
  };

  const sendBit = (bit: 0 | 1): void => {
    const { u, v } = encrypt(bit);
    const w = mod(v - u.reduce((sum, x, j) => sum + x * (secret[j] ?? 0), 0));
    eveDots.push({ value: v, bit });
    bobDots.push({ value: w, bit });
    if (eveDots.length > MAX_DOTS) eveDots.shift();
    if (bobDots.length > MAX_DOTS) bobDots.shift();
    bobBits.push(decode(w));
    eveBits.push(decode(v));
    lastBit = { v, w, bit: decode(w) };
  };

  const send = (): void => {
    const text = input.value.trim() || t("c4.defaultMessage");
    const bits = sentBits(new TextEncoder().encode(text).slice(0, MAX_BYTES));
    const run = ++generation;
    bobBits = [];
    eveBits = [];
    if (reducedMotion()) {
      bits.forEach(sendBit);
      refreshText();
      redraw();
      return;
    }
    let i = 0;
    const started = performance.now();
    const tick = (now: number): void => {
      if (run !== generation) return;
      const due = Math.min(bits.length, Math.floor((now - started) / BIT_MS) + 1);
      for (; i < due; i++) sendBit(bits[i] ?? 0);
      refreshText();
      redraw();
      if (i < bits.length) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    send();
  });
  slider.addEventListener("input", () => {
    eta = Number(slider.value);
    key = makeKey();
  });
  slider.addEventListener("change", send);

  const defaults = new Set<string>();
  const setDefaultMessage = (): void => {
    if (input.value === "" || defaults.has(input.value)) input.value = t("c4.defaultMessage");
    defaults.add(t("c4.defaultMessage"));
  };
  onLangChange(() => {
    setDefaultMessage();
    refreshText();
    redraw();
  });
  setDefaultMessage();

  // The first message leaves on its own when the chapter comes into view.
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        observer.disconnect();
        send();
      }
    },
    { threshold: 0.35 },
  );
  observer.observe(canvas);
  redraw();
}
