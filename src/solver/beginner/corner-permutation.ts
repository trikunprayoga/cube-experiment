import formulas from '../../algorithms/beginner.json';
import { actionVariants, flatten, TOP_TURNS, type Action } from '../optimization/pattern-matcher';
import { LessonBuilder, route, subjectsOf, UPPER_CORNERS } from '../stages';

export const CLASSIC_CORNERS = [...TOP_TURNS, ...actionVariants('T-perm', formulas.cornerSwap, true)];

export function placeYellowCorners(
  lesson: LessonBuilder, actions: readonly Action[] = CLASSIC_CORNERS, cfop = false,
) {
  lesson.begin({ id: cfop ? 'pll-corners' : 'corner-permutation', title: 'Cocokkan sudut kuning', target: 'U',
    detail: 'Geser sudut ke tempat yang benar. Cek dua warna samping tiap sudut terhadap pusat di bawahnya.' });
  const path = route(lesson.state, UPPER_CORNERS, actions);
  const names = path.filter(action => action.moves.length > 1).map(action => action.name);
  lesson.add({ title: names.length ? names.join(' + ') : 'Sejajarkan lapisan atas',
    moves: flatten(path), subjects: subjectsOf(UPPER_CORNERS),
    note: 'Pertahankan seluruh stiker kuning menghadap atas sambil memindahkan sudut.' });
}
