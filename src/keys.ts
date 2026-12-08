// Bob's key pair, shared by the first three chapters: a good private basis and the bad public basis of the same
// lattice, with the moves that lead from one to the other.

import { type Basis, type Step, rotate, scramble, vec } from "./lattice";
import { random } from "./random";

export interface KeyPair {
  readonly privateBasis: Basis;
  readonly publicBasis: Basis;
  /** The moves that turn the private basis into the public one. */
  readonly steps: readonly Step[];
}

const SCRAMBLE_MOVES = 2; // about 18°: Eve's cells are visibly diamonds, and thin enough for the noise to escape

function generate(): KeyPair {
  const turn = random() * Math.PI * 2;
  const skew = ((random() - 0.5) * 12 * Math.PI) / 180;
  const b1 = rotate(vec(0.92 + random() * 0.16, 0), turn);
  const b2 = rotate(vec(0, 0.92 + random() * 0.16), turn + skew);
  const privateBasis: Basis = [b1, b2];
  const { basis, steps } = scramble(privateBasis, SCRAMBLE_MOVES, random() < 0.5 ? 0 : 1);
  return { privateBasis, publicBasis: basis, steps };
}

let current = generate();
const listeners = new Set<(keys: KeyPair) => void>();

export const keys = (): KeyPair => current;

export function onKeysChange(listener: (keys: KeyPair) => void): void {
  listeners.add(listener);
}

export function newKeys(): void {
  current = generate();
  for (const listener of listeners) listener(current);
}
