import { applyMoves } from '../src/core/cube-moves';
import { solvedState } from '../src/core/cube-state';
import { createScramble } from '../src/core/scramble';
import type { CubeState } from '../src/core/types';

export function rng(seed: number) {
  return () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32);
}

export function scrambledStates(count: number, seed = 701): CubeState[] {
  const random = rng(seed);
  return Array.from({ length: count }, () => applyMoves(solvedState(), createScramble(random)));
}

export function randomStates(count: number, seed = 20261127): CubeState[] {
  const random = rng(seed);
  function orbit(size: number, arity: number, parity: number) {
    const slots = Array.from({ length: size }, (_, i) => i);
    for (let i = slots.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      if (j !== i) {
        [slots[i], slots[j]] = [slots[j], slots[i]];
        parity ^= 1;
      }
    }
    if (parity) [slots[0], slots[1]] = [slots[1], slots[0]];
    let sum = 0;
    return slots.map((slot, i) => {
      const orientation = i === size - 1 ? (arity - sum % arity) % arity : Math.floor(random() * arity);
      sum += orientation;
      return slot * arity + orientation;
    });
  }
  return Array.from({ length: count }, () => {
    const parity = Math.floor(random() * 2);
    return { edges: orbit(12, 2, parity), corners: orbit(8, 3, parity) };
  });
}

export function permutations<T>(items: readonly T[]): T[][] {
  if (!items.length) return [[]];
  return items.flatMap((item, index) =>
    permutations(items.filter((_, other) => other !== index)).map(tail => [item, ...tail]),
  );
}
