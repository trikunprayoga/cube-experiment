import { countMoves } from './move-counter';
import type { Move } from '../../core/types';

export interface Shortcut {
  title: string;
  detail: string;
}

export function shortestCandidate<T extends { moves: readonly Move[] }>(candidates: readonly T[]): T {
  if (!candidates.length) throw new Error('Tidak ada rangkaian yang memenuhi target.');
  return candidates.reduce((best, next) => countMoves(next.moves) < countMoves(best.moves) ? next : best);
}
