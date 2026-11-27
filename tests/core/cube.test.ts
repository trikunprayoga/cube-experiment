import { describe, expect, it } from 'vitest';
import { applyMove, applyMoves } from '../../src/core/cube-moves';
import { faceGrid, isSolved, solvedState, stickersOf } from '../../src/core/cube-state';
import { CubeHistory } from '../../src/core/history';
import { invertMoves, moveLabel, OUTER_MOVES, parseMoves } from '../../src/core/notation';
import { createScramble } from '../../src/core/scramble';
import { FACE_INFO } from '../../src/core/types';
import { validateState } from '../../src/core/validator';
import { rng, randomStates } from '../fixtures';

describe('Mesin Rubik', () => {
  it('menjaga identitas, paritas, jumlah stiker dan notasi', () => {
    const state = solvedState();
    for (const move of OUTER_MOVES) {
      const result = applyMove(state, move);
      validateState(result);
      expect(stickersOf(result)).toHaveLength(54);
      expect(parseMoves(moveLabel(move))).toEqual([move]);
      expect(applyMoves(result, invertMoves([move]))).toEqual(state);
      expect(applyMoves(state, Array(4).fill(move))).toEqual(state);
    }
    expect(() => parseMoves('R3 M')).toThrow();
    expect(isSolved(applyMoves(state, parseMoves("R U R' U' ".repeat(6))))).toBe(true);
    const random = rng(701);
    for (let i = 0; i < 150; i++) {
      const moves = createScramble(random);
      expect(moves).toHaveLength(20);
      expect(moves.slice(1).every((move, i) =>
        FACE_INFO[move.face].axis !== FACE_INFO[moves[i].face].axis)).toBe(true);
      validateState(applyMoves(state, moves));
      expect(isSolved(applyMoves(state, [...moves, ...invertMoves(moves)]))).toBe(true);
    }
  });

  it('membaca grid dari sudut pandang luar tiap sisi', () => {
    const start = solvedState();
    expect([FACE_INFO.F.color, FACE_INFO.U.color, FACE_INFO.R.color]).toEqual(['hijau', 'kuning', 'oranye']);
    const front = faceGrid(applyMoves(start, parseMoves('R')), 'F');
    expect(front).toEqual(['F', 'F', 'D', 'F', 'F', 'D', 'F', 'F', 'D']);
    expect(faceGrid(applyMoves(start, parseMoves('F')), 'R').filter((_, i) => i % 3 === 0))
      .toEqual(['U', 'U', 'U']);
    expect(faceGrid(applyMoves(start, parseMoves('U')), 'F').slice(0, 3)).toEqual(['R', 'R', 'R']);
  });

  it('menguji snapshot legal dan menolak flip, twist, duplikasi, dan paritas ilegal', () => {
    randomStates(100).forEach(validateState);
    const start = solvedState();
    expect(() => validateState({ ...start, edges: [1, ...start.edges.slice(1)] })).toThrow();
    expect(() => validateState({ ...start, corners: [1, ...start.corners.slice(1)] })).toThrow();
    expect(() => validateState({ ...start, edges: [2, 0, ...start.edges.slice(2)] })).toThrow();
    expect(() => validateState({ ...start, edges: [2, ...start.edges.slice(1)] })).toThrow();
  });

  it('menghapus cabang redo hanya saat gerakan baru dibuat', () => {
    const history = new CubeHistory();
    const [r, u] = parseMoves('R U');
    history.push(r);
    history.push(u);
    history.undo();
    expect(history.redoMove).toEqual(u);
    history.redo();
    expect(history.state).toEqual(applyMoves(solvedState(), [r, u]));
    history.undo();
    history.push(r);
    expect(history.canRedo).toBe(false);
    expect(history.entries).toEqual([r, r]);
  });
});
