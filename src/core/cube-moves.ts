import { ARITY, ORBITS, SLOTS, sameVector } from './cube-state';
import { OUTER_MOVES } from './notation';
import { FACE_INFO, type Axis, type CubeState, type Move, type Orbit, type Vec3 } from './types';

export type Transition = Record<Orbit, Uint8Array>;

export const moveId = ({ face, turns }: Move) => face + turns;

export function signedQuarterTurns({ face, turns }: Move): number {
  return FACE_INFO[face].sign * (turns === 3 ? -1 : turns);
}

export function rotateVector(vector: Vec3, axis: Axis, turns: number): Vec3 {
  const result: [number, number, number] = [...vector];
  const i = (axis + 1) % 3, j = (axis + 2) % 3;
  for (let n = 0; n < (turns + 4) % 4; n++) {
    [result[i], result[j]] = [-result[j], result[i]];
  }
  return result;
}

function turnTransition(move: Move): Transition {
  const { axis, sign } = FACE_INFO[move.face];
  const turns = signedQuarterTurns(move);
  function orbitMap(orbit: Orbit): Uint8Array {
    const slots = SLOTS[orbit];
    const arity = ARITY[orbit];
    return Uint8Array.from({ length: 24 }, (_, code) => {
      const { position, faces } = slots[Math.floor(code / arity)];
      if (position[axis] !== sign) return code;
      const next = rotateVector(position, axis, turns);
      const normal = rotateVector(FACE_INFO[faces[code % arity]].normal, axis, turns);
      const destination = slots.findIndex(slot => sameVector(next, slot.position));
      const orientation = slots[destination].faces.findIndex(face => sameVector(normal, FACE_INFO[face].normal));
      return destination * arity + orientation;
    });
  }
  return { edges: orbitMap('edges'), corners: orbitMap('corners') };
}

export const TURN_TRANSITIONS = new Map(OUTER_MOVES.map(move => [moveId(move), turnTransition(move)]));

export function sequenceTransition(moves: readonly Move[]): Transition {
  const result = {
    edges: Uint8Array.from({ length: 24 }, (_, i) => i),
    corners: Uint8Array.from({ length: 24 }, (_, i) => i),
  };
  for (const move of moves) {
    const step = TURN_TRANSITIONS.get(moveId(move))!;
    for (const orbit of ORBITS) {
      result[orbit] = result[orbit].map(code => step[orbit][code]);
    }
  }
  return result;
}

export function applyTransition(state: CubeState, transition: Transition): CubeState {
  return {
    edges: state.edges.map(code => transition.edges[code]),
    corners: state.corners.map(code => transition.corners[code]),
  };
}

export function applyMove(state: CubeState, move: Move): CubeState {
  return applyTransition(state, TURN_TRANSITIONS.get(moveId(move))!);
}

export const applyMoves = (state: CubeState, moves: readonly Move[]) =>
  moves.reduce(applyMove, state);
