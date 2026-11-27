import type { LessonBuilder } from '../stages';
import { solveCross } from './cross';
import { solveF2L } from './f2l';
import { solveOLL } from './oll';
import { solvePLL } from './pll';

export function solveCfop(lesson: LessonBuilder) {
  solveCross(lesson);
  solveF2L(lesson);
  solveOLL(lesson);
  solvePLL(lesson);
}
