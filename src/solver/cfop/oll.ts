import candidates from '../../algorithms/oll.json';
import { yellowCross } from '../beginner/yellow-cross';
import { orientYellowCorners } from '../beginner/yellow-face';
import { actionVariants, preserves, TOP_TURNS } from '../optimization/pattern-matcher';
import { FIRST_TWO, type LessonBuilder } from '../stages';

export const OLL_CORNERS = [
  ...TOP_TURNS,
  ...candidates.flatMap(({ name, moves }) => actionVariants(name, moves)).filter(action =>
    preserves(action, FIRST_TWO) && action.next.edges.slice(0, 8).every((code, i) => (code & 1) === (i & 1))),
];

export function solveOLL(lesson: LessonBuilder) {
  yellowCross(lesson, true);
  orientYellowCorners(lesson, OLL_CORNERS, true);
}
