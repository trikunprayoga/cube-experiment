export const FACES = ['R', 'L', 'U', 'D', 'F', 'B'] as const;
export type Face = typeof FACES[number];
export type Vec3 = readonly [number, number, number];
export type Axis = 0 | 1 | 2;
export type Turns = 1 | 2 | 3;
export type Move = Readonly<{ face: Face; turns: Turns }>;
export type Orbit = 'edges' | 'corners';

/** Values give the oriented slot occupied by each piece, in solved piece order. */
export type CubeState = Readonly<Record<Orbit, readonly number[]>>;

export const FACE_INFO = {
  R: { axis: 0, sign: 1, normal: [1, 0, 0], label: 'kanan', color: 'oranye' },
  L: { axis: 0, sign: -1, normal: [-1, 0, 0], label: 'kiri', color: 'merah' },
  U: { axis: 1, sign: -1, normal: [0, -1, 0], label: 'atas', color: 'kuning' },
  D: { axis: 1, sign: 1, normal: [0, 1, 0], label: 'bawah', color: 'putih' },
  F: { axis: 2, sign: 1, normal: [0, 0, 1], label: 'depan', color: 'hijau' },
  B: { axis: 2, sign: -1, normal: [0, 0, -1], label: 'belakang', color: 'biru' },
} as const satisfies Record<Face, {
  axis: Axis; sign: 1 | -1; normal: Vec3; label: string; color: string;
}>;
