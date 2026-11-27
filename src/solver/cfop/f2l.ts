import triggers from '../../algorithms/f2l.json';
import { isPieceSolved, pieceLabel, SLOTS } from '../../core/cube-state';
import { actionVariants, flatten, preserves, TOP_TURNS } from '../optimization/pattern-matcher';
import { simplifyMoves } from '../optimization/move-simplifier';
import { shortestCandidate } from '../optimization/shortcut-finder';
import { CROSS, LessonBuilder, MIDDLE, route, subjectsOf, WHITE_CORNERS } from '../stages';

const insertions = triggers.flatMap(alg => actionVariants('Pasangkan dan masukkan', alg));
const pairs = WHITE_CORNERS.map((piece, index) => [piece, MIDDLE[index]] as const);

export function solveF2L(lesson: LessonBuilder) {
  lesson.begin({ id: 'f2l', title: 'Pasangkan sudut dan rusuk', target: 'F',
    detail: 'Cari sudut putih dan rusuk yang berbagi warna samping. Masukkan keduanya ke satu slot.' });
  const remaining = [...pairs];
  const protectedPieces = [...CROSS];
  while (remaining.length) {
    const actions = [...TOP_TURNS, ...insertions.filter(action => preserves(action, protectedPieces))];
    const ready = remaining.findIndex(pair => pair.every(piece => isPieceSolved(lesson.state, ...piece)));
    if (ready >= 0) {
      protectedPieces.push(...remaining.splice(ready, 1)[0]);
      continue;
    }
    const candidates = remaining.map(pair => ({
      pair,
      moves: simplifyMoves(flatten(route(lesson.state, pair, actions))),
    }));
    const { pair, moves } = shortestCandidate(candidates);
    const saved = candidates[0].moves.length - moves.length;

    lesson.add({ title: `Pasang pasangan ${pieceLabel(...pair[1])}`, moves, subjects: subjectsOf(pair),
      target: SLOTS.edges[pair[1][1]].faces[0],
      note: 'Ikuti kedua kepingan melalui putaran. Keduanya akan mengisi celah yang sama.',
      shortcut: saved > 0 ? {
        title: 'Dahulukan pasangan yang lebih dekat',
        detail: `Dari posisi ini, pasangan ini perlu ${saved} putaran lebih sedikit daripada pasangan pertama dalam urutan tetap.`,
      } : undefined,
    });
    protectedPieces.push(...pair);
    remaining.splice(remaining.indexOf(pair), 1);
  }
}
