import formulas from '../../algorithms/beginner.json';
import { pieceLabel } from '../../core/cube-state';
import { actionVariants, flatten, preserves, TOP_TURNS } from '../optimization/pattern-matcher';
import { CROSS, LessonBuilder, WHITE_CORNERS, route, subjectsOf } from '../stages';

const insertions = actionVariants('Masukkan sudut', formulas.corner, true);

export function whiteCorners(lesson: LessonBuilder) {
  lesson.begin({ id: 'white-corners', title: 'Pasang sudut putih', target: 'D',
    detail: 'Pilih kepingan sudut dari tiga warnanya. Bawa ke atas tempatnya, lalu masukkan dengan rangkaian pendek.' });
  WHITE_CORNERS.forEach((piece, i) => {
    const protectedPieces = [...CROSS, ...WHITE_CORNERS.slice(0, i)];
    const actions = [...TOP_TURNS, ...insertions.filter(action => preserves(action, protectedPieces))];
    lesson.add({ title: `Pasang sudut ${pieceLabel(...piece)}`,
      moves: flatten(route(lesson.state, [piece], actions)), subjects: subjectsOf([piece]),
      note: 'Sudut masuk ke pertemuan tiga pusat dengan warna yang sama.' });
  });
}
