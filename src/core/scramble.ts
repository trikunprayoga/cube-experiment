import { OUTER_MOVES } from './notation';
import { FACE_INFO, type Move } from './types';

export function createScramble(random = Math.random, length = 20): Move[] {
  const moves: Move[] = [];
  while (moves.length < length) {
    const last = moves.at(-1);
    const candidates = last
      ? OUTER_MOVES.filter(move => FACE_INFO[move.face].axis !== FACE_INFO[last.face].axis)
      : OUTER_MOVES;
    moves.push(candidates[Math.floor(random() * candidates.length)]);
  }
  return moves;
}
