import { pieceLabel } from '../../core/cube-state';
import { findCross } from '../cfop/cross';
import { CROSS, CROSS_ORDER, LessonBuilder, subjectsOf } from '../stages';

export function whiteCross(lesson: LessonBuilder) {
  lesson.begin({ id: 'white-cross', title: 'Buat cross putih', target: 'D',
    detail: 'Tempatkan rusuk putih satu per satu. Cek letak warna sampingnya terhadap warna pusat.' });
  CROSS_ORDER.forEach((piece, i) => lesson.add({
    title: `Tempatkan rusuk ${pieceLabel('edges', piece)}`,
    moves: findCross(lesson.state, i + 1),
    subjects: subjectsOf([CROSS[i]]),
    note: 'Setelah rangkaian ini, lihat sisi putih dan cocokkan warna sampingnya dengan pusat.',
  }));
}
