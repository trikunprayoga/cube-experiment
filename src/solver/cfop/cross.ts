import { TURN_TRANSITIONS, moveId } from '../../core/cube-moves';
import { solvedCode } from '../../core/cube-state';
import { invertMove, OUTER_MOVES } from '../../core/notation';
import type { CubeState, Move } from '../../core/types';
import { CROSS, CROSS_ORDER, LessonBuilder, subjectsOf } from '../stages';

const forward = OUTER_MOVES.map(move => TURN_TRANSITIONS.get(moveId(move))!.edges);
const inverseIndex = OUTER_MOVES.map(move =>
  OUTER_MOVES.findIndex(other => moveId(other) === moveId(invertMove(move))),
);
const tables = new Map<number, Uint8Array>();

const codeOf = (codes: readonly number[]) => codes.reduce((index, code) => index * 24 + code, 0);
const UNREACHED = 255;
const GOAL = 254;

function routeTable(size: number): Uint8Array {
  const cached = tables.get(size);
  if (cached) return cached;
  const table = new Uint8Array(24 ** size).fill(UNREACHED);
  const queue = new Uint32Array(table.length);
  const goal = codeOf(CROSS_ORDER.slice(0, size).map(piece => solvedCode('edges', piece)));
  const position = new Uint8Array(size);
  queue[0] = goal;
  table[goal] = GOAL;

  for (let head = 0, tail = 1; head < tail; head++) {
    let index = queue[head];
    for (let i = size - 1; i >= 0; i--) {
      position[i] = index % 24;
      index = Math.floor(index / 24);
    }
    for (let move = 0; move < forward.length; move++) {
      const map = forward[move];
      let next = 0;
      for (let i = 0; i < size; i++) next = next * 24 + map[position[i]];
      if (table[next] !== UNREACHED) continue;
      table[next] = inverseIndex[move];
      queue[tail++] = next;
    }
  }
  tables.set(size, table);
  return table;
}

export function findCross(state: CubeState, size: number = CROSS_ORDER.length): Move[] {
  let codes = CROSS_ORDER.slice(0, size).map(piece => state.edges[piece]);
  if (codes.every((code, i) => code === solvedCode('edges', CROSS_ORDER[i]))) return [];
  const table = routeTable(size);
  const moves: Move[] = [];
  for (let turn = table[codeOf(codes)]; turn !== GOAL; turn = table[codeOf(codes)]) {
    if (turn === UNREACHED) throw new Error('Cross tidak dapat dibuat dari posisi ini.');
    moves.push(OUTER_MOVES[turn]);
    codes = codes.map(code => forward[turn][code]);
  }
  return moves;
}

export function solveCross(lesson: LessonBuilder) {
  lesson.begin({ id: 'cross', title: 'Buat cross putih', target: 'D',
    detail: 'Susun empat rusuk putih sekaligus. Warna samping setiap rusuk harus sejajar dengan pusatnya.' });
  lesson.add({ title: 'Rangkaian cross putih', moves: findCross(lesson.state), subjects: subjectsOf(CROSS) });
}
