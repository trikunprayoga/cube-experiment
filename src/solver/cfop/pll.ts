import candidates from '../../algorithms/pll.json';
import { placeYellowCorners } from '../beginner/corner-permutation';
import { placeYellowEdges } from '../beginner/edge-permutation';
import { actionVariants, preserves, TOP_TURNS } from '../optimization/pattern-matcher';
import { FIRST_TWO, UPPER_CORNERS, type LessonBuilder } from '../stages';

export const PLL_CORNERS = [
  ...TOP_TURNS,
  ...candidates.corners.flatMap(({ name, moves }) => actionVariants(name, moves, true))
    .filter(action => preserves(action, FIRST_TWO)
      && action.next.corners.slice(0, 12).every((code, i) => code % 3 === i % 3)
      && action.next.edges.slice(0, 8).every((code, i) => (code & 1) === (i & 1))),
];

export const PLL_EDGES = candidates.edges.flatMap(({ name, moves }) => actionVariants(name, moves, true))
  .filter(action => preserves(action, [...FIRST_TWO, ...UPPER_CORNERS])
    && action.next.edges.slice(0, 8).every((code, i) => (code & 1) === (i & 1)));

export function solvePLL(lesson: LessonBuilder) {
  placeYellowCorners(lesson, PLL_CORNERS, true);
  placeYellowEdges(lesson, PLL_EDGES, true);
}
