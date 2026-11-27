import formulas from '../../algorithms/beginner.json';
import { actionVariants, flatten, preserves, type Action } from '../optimization/pattern-matcher';
import { FIRST_TWO, LessonBuilder, route, subjectsOf, UPPER_CORNERS, UPPER_EDGES } from '../stages';

export const CLASSIC_EDGE_CYCLES = actionVariants('Siklus tiga rusuk', formulas.edgeCycle, true)
  .filter(action => preserves(action, [...FIRST_TWO, ...UPPER_CORNERS]));

export function placeYellowEdges(
  lesson: LessonBuilder, actions: readonly Action[] = CLASSIC_EDGE_CYCLES, cfop = false,
) {
  lesson.begin({ id: cfop ? 'pll-edges' : 'edge-permutation', title: 'Cocokkan rusuk terakhir', target: 'U',
    detail: 'Pindahkan rusuk kuning ke tempatnya. Cek kembali keenam sisi setelah rangkaian selesai.' });
  const path = route(lesson.state, UPPER_EDGES, actions);
  lesson.add({ title: path.map(action => action.name).join(' + '), moves: flatten(path),
    subjects: subjectsOf(UPPER_EDGES),
    note: 'Warna samping keempat rusuk atas sekarang harus sama dengan pusat masing-masing.' });
}
