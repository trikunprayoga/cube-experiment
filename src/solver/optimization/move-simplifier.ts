import type { Move, Turns } from '../../core/types';

export function simplifyMoves(moves: readonly Move[]): Move[] {
  const result: Move[] = [];
  for (const move of moves) {
    const previous = result.at(-1);
    if (previous?.face !== move.face) {
      result.push(move);
      continue;
    }
    result.pop();
    const turns = (previous.turns + move.turns) % 4;
    if (turns) result.push({ face: move.face, turns: turns as Turns });
  }
  return result;
}
