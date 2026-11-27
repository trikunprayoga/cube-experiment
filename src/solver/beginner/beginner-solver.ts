import type { LessonBuilder } from '../stages';
import { placeYellowCorners } from './corner-permutation';
import { placeYellowEdges } from './edge-permutation';
import { middleLayer } from './middle-layer';
import { whiteCorners } from './white-corners';
import { whiteCross } from './white-cross';
import { yellowCross } from './yellow-cross';
import { orientYellowCorners } from './yellow-face';

export function solveBeginner(lesson: LessonBuilder) {
  whiteCross(lesson);
  whiteCorners(lesson);
  middleLayer(lesson);
  yellowCross(lesson);
  orientYellowCorners(lesson);
  placeYellowCorners(lesson);
  placeYellowEdges(lesson);
}
