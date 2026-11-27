import { applyMoves } from '../core/cube-moves';
import { solvedCode, SLOTS } from '../core/cube-state';
import type { CubeState, Face, Move } from '../core/types';
import { corner, edge, findPath, type Action, type Piece } from './optimization/pattern-matcher';
import type { Shortcut } from './optimization/shortcut-finder';

export type Method = 'beginner' | 'cfop';
export const METHOD_LABELS = { beginner: 'Klasik', cfop: 'CFOP 2-look' } as const;

export type LessonPart = {
  title: string;
  moves: readonly Move[];
  subjects?: readonly string[];
  target?: Face;
  note?: string;
  shortcut?: Shortcut;
};

export type Stage = {
  id: string;
  title: string;
  detail: string;
  target: Face;
  parts: LessonPart[];
};

export type LessonPlan = {
  kind: 'scramble' | 'solution';
  method?: Method;
  initial: CubeState;
  stages: Stage[];
};

export class LessonBuilder {
  readonly stages: Stage[] = [];

  constructor(public state: CubeState) {}

  begin(stage: Omit<Stage, 'parts'>) { this.stages.push({ ...stage, parts: [] }); }

  add(part: LessonPart) {
    if (!part.moves.length) return;
    this.state = applyMoves(this.state, part.moves);
    this.stages.at(-1)!.parts.push(part);
  }
}

export const CROSS_ORDER = [5, 4, 7, 6] as const;
export const CROSS = CROSS_ORDER.map(edge);
export const WHITE_CORNERS = [4, 7, 6, 5].map(corner);
export const MIDDLE = [8, 11, 10, 9].map(edge);
export const WHITE_LAYER = [...CROSS, ...WHITE_CORNERS];
export const FIRST_TWO = [...WHITE_LAYER, ...MIDDLE];
export const UPPER_EDGES = [0, 1, 2, 3].map(edge);
export const UPPER_CORNERS = [0, 1, 2, 3].map(corner);
export const subjectsOf = (pieces: readonly Piece[]) =>
  pieces.map(([orbit, index]) => SLOTS[orbit][index].faces.join(''));

export function route(
  state: CubeState, pieces: readonly Piece[], actions: readonly Action[], unordered = false,
): Action[] {
  return findPath(
    pieces.map(([orbit, index]) => state[orbit][index]),
    pieces.map(([orbit, index]) => solvedCode(orbit, index)),
    pieces.map(([orbit]) => orbit),
    actions, unordered,
  );
}
