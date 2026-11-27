import formulas from '../../algorithms/beginner.json';
import { pieceLabel, SLOTS } from '../../core/cube-state';
import { actionVariants, flatten, preserves, TOP_TURNS } from '../optimization/pattern-matcher';
import { LessonBuilder, MIDDLE, WHITE_LAYER, route, subjectsOf } from '../stages';

const insertions = [
  ...actionVariants('Sisip kanan', formulas.middleRight, true),
  ...actionVariants('Sisip kiri', formulas.middleLeft, true),
];

export function middleLayer(lesson: LessonBuilder) {
  lesson.begin({ id: 'middle-layer', title: 'Isi lapisan tengah', target: 'F',
    detail: 'Cari rusuk yang tidak punya stiker kuning atau putih, lalu sisipkan di antara dua pusat yang cocok.' });
  MIDDLE.forEach((piece, i) => {
    const protectedPieces = [...WHITE_LAYER, ...MIDDLE.slice(0, i)];
    const actions = [...TOP_TURNS, ...insertions.filter(action => preserves(action, protectedPieces))];
    lesson.add({ title: `Sisipkan rusuk ${pieceLabel(...piece)}`,
      moves: flatten(route(lesson.state, [piece], actions)), subjects: subjectsOf([piece]),
      target: SLOTS.edges[piece[1]].faces[0],
      note: 'Setelah selesai, sisi putih dan rusuk tengah yang sudah benar tetap pada tempatnya.' });
  });
}
