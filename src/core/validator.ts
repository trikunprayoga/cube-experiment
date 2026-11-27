import { ARITY, ORBITS, SLOTS } from './cube-state';
import type { CubeState } from './types';

function permutationParity(slots: readonly number[]): number {
  let parity = 0;
  for (let left = 0; left < slots.length; left++) {
    for (let right = left + 1; right < slots.length; right++) {
      if (slots[left] > slots[right]) parity ^= 1;
    }
  }
  return parity;
}

export function validateState(state: CubeState): void {
  const locations: Record<'edges' | 'corners', number[]> = { edges: [], corners: [] };
  for (const orbit of ORBITS) {
    const codes = state[orbit];
    const arity = ARITY[orbit];
    if (codes.length !== SLOTS[orbit].length ||
      codes.some(code => !Number.isInteger(code) || code < 0 || code >= 24)) {
      throw new Error('Susunan kepingan tidak valid.');
    }
    const slots = codes.map(code => Math.floor(code / arity));
    if (new Set(slots).size !== slots.length || codes.reduce((sum, code) => sum + code % arity, 0) % arity) {
      throw new Error('Posisi atau orientasi kepingan tidak valid.');
    }
    locations[orbit] = slots;
  }
  if (permutationParity(locations.edges) !== permutationParity(locations.corners)) {
    throw new Error('Permutasi rusuk dan sudut tidak mungkin dari putaran biasa.');
  }
}
