import type { Move } from '../../core/types';

/** HTM: each outer-face turn, including a half turn, counts once. */
export const countMoves = (moves: readonly Move[]) => moves.length;
