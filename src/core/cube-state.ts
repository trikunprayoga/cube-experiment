import { FACE_INFO, FACES, type CubeState, type Face, type Orbit, type Vec3 } from './types';

export const EDGE_NAMES = ['UR', 'UF', 'UL', 'UB', 'DR', 'DF', 'DL', 'DB', 'FR', 'FL', 'BL', 'BR'] as const;
export const CORNER_NAMES = ['URF', 'UFL', 'ULB', 'UBR', 'DFR', 'DLF', 'DBL', 'DRB'] as const;
export const ORBITS = ['edges', 'corners'] as const;
export const ARITY = { edges: 2, corners: 3 } as const;

export const SLOTS = {
  edges: EDGE_NAMES.map(name => toSlot(name)),
  corners: CORNER_NAMES.map(name => toSlot(name)),
};

function toSlot(name: string) {
  const faces = [...name] as Face[];
  const normals = faces.map(face => FACE_INFO[face].normal);
  const position: Vec3 = [
    normals.reduce((n, v) => n + v[0], 0),
    normals.reduce((n, v) => n + v[1], 0),
    normals.reduce((n, v) => n + v[2], 0),
  ];
  return { faces, position };
}

export const sameVector = (a: Vec3, b: Vec3) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2];

export const solvedCode = (orbit: Orbit, piece: number) => piece * ARITY[orbit];

export const solvedState = (): CubeState => ({
  edges: EDGE_NAMES.map((_, piece) => solvedCode('edges', piece)),
  corners: CORNER_NAMES.map((_, piece) => solvedCode('corners', piece)),
});

export const isPieceSolved = (state: CubeState, orbit: Orbit, piece: number) =>
  state[orbit][piece] === solvedCode(orbit, piece);

export const isSolved = (state: CubeState) =>
  ORBITS.every(orbit => state[orbit].every((_, piece) => isPieceSolved(state, orbit, piece)));

export const stateKey = (state: CubeState) => `${state.edges.join(',')}|${state.corners.join(',')}`;

export type Sticker = { position: Vec3; side: Face; color: Face; piece: string };

export const pieceLabel = (orbit: Orbit, piece: number) =>
  SLOTS[orbit][piece].faces.map(face => FACE_INFO[face].color).join('–');

export function stickersOf(state: CubeState): Sticker[] {
  const stickers: Sticker[] = FACES.map(face => ({
    position: FACE_INFO[face].normal, side: face, color: face, piece: face,
  }));
  for (const orbit of ORBITS) {
    const arity = ARITY[orbit];
    state[orbit].forEach((code, piece) => {
      const slot = SLOTS[orbit][Math.floor(code / arity)];
      const colors = SLOTS[orbit][piece].faces;
      colors.forEach((color, i) => stickers.push({
        position: slot.position, side: slot.faces[(i + code % arity) % arity],
        color, piece: colors.join(''),
      }));
    });
  }
  return stickers;
}

export function faceAxes(side: Face): { normal: Vec3; up: Vec3; right: Vec3; down: Vec3 } {
  const up: Vec3 = side === 'U' ? [0, 0, -1] : side === 'D' ? [0, 0, 1] : [0, -1, 0];
  const normal = FACE_INFO[side].normal;
  const right: Vec3 = [
    normal[1] * up[2] - normal[2] * up[1],
    normal[2] * up[0] - normal[0] * up[2],
    normal[0] * up[1] - normal[1] * up[0],
  ];
  const down: Vec3 = [-up[0], -up[1], -up[2]];
  return { normal, up, right, down };
}

export function faceGrid(state: CubeState, side: Face): Face[] {
  const { up, right } = faceAxes(side);
  const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const grid: Face[] = [];
  for (const { position, color } of stickersOf(state).filter(s => s.side === side)) {
    grid[(1 - dot(position, up)) * 3 + dot(position, right) + 1] = color;
  }
  return grid;
}
