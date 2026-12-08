// Randomness from the Web Crypto API, buffered. Nothing here protects a real secret (this page is a toy), but a
// lattice demo that drew its "keys" from Math.random would set a bad example.

const pool = new Uint32Array(1024);
let next = pool.length;

/** A uniform number in [0, 1). */
export function random(): number {
  if (next >= pool.length) {
    crypto.getRandomValues(pool);
    next = 0;
  }
  return (pool[next++] as number) / 2 ** 32;
}

/** A uniform integer in [min, max]. */
export const randomInt = (min: number, max: number): number => min + Math.floor(random() * (max - min + 1));

/** A standard normal sample (Box–Muller). */
export function gaussian(): number {
  const u = 1 - random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * random());
}
