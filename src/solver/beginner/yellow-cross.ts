import formulas from '../../algorithms/beginner.json';
import { actionVariants, flatten, preserves, TOP_TURNS } from '../optimization/pattern-matcher';
import { FIRST_TWO, LessonBuilder, route, subjectsOf, UPPER_EDGES } from '../stages';
import type { CubeState } from '../../core/types';

const crossActions = [
  ...TOP_TURNS,
  ...actionVariants('Rumus cross kuning', formulas.edgeOrientation, true)
    .filter(action => preserves(action, FIRST_TWO)),
];

export function yellowEdgePattern(state: CubeState): string {
  const up = state.edges.slice(0, 4).filter(code => code % 2 === 0).map(code => code / 2);
  if (up.length === 0) return 'Titik';
  if (up.length === 4) return 'Cross';
  return Math.abs(up[0] - up[1]) === 2 ? 'Garis' : 'Bentuk L';
}

export function yellowCross(lesson: LessonBuilder, cfop = false) {
  lesson.begin({ id: cfop ? 'oll-edges' : 'yellow-cross', title: 'Buat cross kuning', target: 'U',
    detail: 'Perhatikan empat rusuk atas. Bentuk cross dari stiker kuning. Sudut dan warna samping menyusul.' });
  const pattern = yellowEdgePattern(lesson.state);
  const actions = route(lesson.state, UPPER_EDGES, crossActions, true);
  lesson.add({ title: `Pola ${pattern.toLowerCase()}`, moves: flatten(actions), subjects: subjectsOf(UPPER_EDGES),
    note: 'Lihat pola rusuk kuning dari atas. Dua lapisan bawah akan tetap selesai di akhir rangkaian.' });
}
