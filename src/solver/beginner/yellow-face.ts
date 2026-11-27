import formulas from '../../algorithms/beginner.json';
import { ARITY } from '../../core/cube-state';
import { actionVariants, flatten, preserves, TOP_TURNS, type Action } from '../optimization/pattern-matcher';
import { FIRST_TWO, LessonBuilder, route, subjectsOf, UPPER_CORNERS } from '../stages';

export const CLASSIC_ORIENTATION = [
  ...TOP_TURNS,
  ...actionVariants('Sune', formulas.cornerOrientation, true)
    .filter(action => preserves(action, FIRST_TWO) && action.next.edges.slice(0, 8)
      .every((code, i) => code % ARITY.edges === i % ARITY.edges)),
];

export function orientYellowCorners(
  lesson: LessonBuilder, actions: readonly Action[] = CLASSIC_ORIENTATION, cfop = false,
) {
  lesson.begin({ id: cfop ? 'oll-corners' : 'yellow-face', title: 'Lengkapi sisi kuning', target: 'U',
    detail: 'Arahkan stiker kuning pada keempat sudut ke atas. Warna sampingnya boleh belum sejajar.' });
  const path = route(lesson.state, UPPER_CORNERS, actions, true);
  const pattern = path.filter(action => action.moves.length > 1).map(action => action.name);
  lesson.add({ title: cfop ? `Pola ${pattern.join(' + ')}` : 'Arahkan sudut kuning',
    moves: flatten(path), subjects: subjectsOf(UPPER_CORNERS),
    note: cfop ? 'Rumus dipilih sesuai pola sudut kuning yang terlihat dari atas.'
      : 'Rangkaian Sune bisa diulang dari sudut berbeda untuk mengubah arah stiker kuning.' });
}
