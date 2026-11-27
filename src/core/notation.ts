import { FACE_INFO, FACES, type Face, type Move, type Turns } from './types';

export const OUTER_MOVES: readonly Move[] = FACES.flatMap(face =>
  ([1, 2, 3] as const).map(turns => ({ face, turns })),
);

export function parseMoves(sequence: string): Move[] {
  const trimmed = sequence.trim();
  if (!trimmed) return [];
  return trimmed.split(/\s+/).map(token => {
    const match = /^([RLUDFB])([2'′])?$/.exec(token);
    if (!match) throw new Error(`Notasi tidak didukung: ${token}`);
    return { face: match[1] as Face, turns: match[2] === '2' ? 2 : match[2] ? 3 : 1 };
  });
}

export const invertMove = (move: Move): Move => ({
  face: move.face, turns: (4 - move.turns) as Turns,
});

export const invertMoves = (moves: readonly Move[]): Move[] => [...moves].reverse().map(invertMove);

export const sameMove = (a: Move, b: Move) => a.face === b.face && a.turns === b.turns;

export const moveLabel = ({ face, turns }: Move) => face + (turns === 2 ? '2' : turns === 3 ? '′' : '');

export function moveInstruction({ face, turns }: Move): { title: string; detail: string } {
  const { label, color } = FACE_INFO[face];
  const direction = turns === 3 ? 'berlawanan arah jarum jam' : 'searah jarum jam';
  return {
    title: turns === 2 ? `Putar sisi ${label} 180°.` : `Putar sisi ${label} 90° ${direction}.`,
    detail: turns === 2 ? `Cari pusat ${color}. Putar setengah putaran.` :
      `Cari pusat ${color} dan lihat langsung ke sisi itu saat menentukan arah.`,
  };
}

const AROUND = ['F', 'R', 'B', 'L'] as const;
export function rotateNotations(moves: readonly Move[], quarterTurns: number): Move[] {
  return moves.map(move => {
    const index = AROUND.findIndex(face => face === move.face);
    return index < 0 ? move : { ...move, face: AROUND[(index + quarterTurns) % 4] };
  });
}
