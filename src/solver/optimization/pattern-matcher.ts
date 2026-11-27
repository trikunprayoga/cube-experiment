import { sequenceTransition, type Transition } from '../../core/cube-moves';
import { solvedCode } from '../../core/cube-state';
import { parseMoves, invertMoves, rotateNotations } from '../../core/notation';
import type { Move, Orbit } from '../../core/types';

export type Piece = readonly [orbit: Orbit, index: number];
export type Action = {
  name: string;
  moves: readonly Move[];
  next: Transition;
};

export const makeAction = (name: string, moves: readonly Move[]): Action =>
  ({ name, moves, next: sequenceTransition(moves) });

export const edge = (piece: number): Piece => ['edges', piece];
export const corner = (piece: number): Piece => ['corners', piece];

export const preserves = (action: Action, pieces: readonly Piece[]) =>
  pieces.every(([orbit, piece]) => action.next[orbit][solvedCode(orbit, piece)] === solvedCode(orbit, piece));

export const TOP_TURNS = parseMoves("U U' U2").map(move => makeAction('Atur lapisan atas', [move]));

export function actionVariants(name: string, alg: string, includeInverse = false): Action[] {
  const base = parseMoves(alg);
  return [0, 1, 2, 3].flatMap(side => {
    const moves = rotateNotations(base, side);
    const variants = [makeAction(name, moves)];
    if (includeInverse) variants.push(makeAction(name, invertMoves(moves)));
    return variants;
  });
}

export const flatten = (actions: readonly Action[]): Move[] => actions.flatMap(action => action.moves);

/** Finds a least-cost route in a small projection, ignoring pieces irrelevant to the stage. */
export function findPath(
  source: readonly number[], goal: readonly number[], orbits: readonly Orbit[],
  actions: readonly Action[], unordered = false,
): Action[] {
  const keyOf = (codes: readonly number[]) => {
    const ordered = unordered ? [...codes].sort((a, b) => a - b) : codes;
    return ordered.reduce((key, code) => key * 24 + code, 0);
  };
  const startKey = keyOf(source), targetKey = keyOf(goal);
  if (startKey === targetKey) return [];

  const distances = new Map([[startKey, 0]]);
  const incoming = new Map<number, { from: number; action: Action }>();
  const queue: Array<Array<{ key: number; codes: readonly number[] }>> = [[{ key: startKey, codes: source }]];
  for (let distance = 0; distance < queue.length; distance++) {
    for (const current of queue[distance] ?? []) {
      if (distances.get(current.key) !== distance) continue;
      if (current.key === targetKey) {
        const path: Action[] = [];
        for (let key = targetKey; key !== startKey;) {
          const { from, action } = incoming.get(key)!;
          path.push(action);
          key = from;
        }
        return path.reverse();
      }
      for (const action of actions) {
        const codes = current.codes.map((code, i) => action.next[orbits[i]][code]);
        const key = keyOf(codes), candidate = distance + action.moves.length;
        if (candidate >= (distances.get(key) ?? Infinity)) continue;
        distances.set(key, candidate);
        incoming.set(key, { from: current.key, action });
        (queue[candidate] ??= []).push({ key, codes });
      }
    }
  }
  throw new Error('Pola pada tahap ini tidak tercakup.');
}
