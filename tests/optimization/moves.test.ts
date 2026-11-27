import { expect, it } from 'vitest';
import { applyMoves } from '../../src/core/cube-moves';
import { solvedState } from '../../src/core/cube-state';
import { parseMoves } from '../../src/core/notation';
import { simplifyMoves } from '../../src/solver/optimization/move-simplifier';

it('menyederhanakan notasi dan menjaga susunan', () => {
  const start = solvedState();
  const moves = parseMoves("R R R U U' F F");
  expect(simplifyMoves(moves)).toEqual(parseMoves("R' F2"));
  expect(applyMoves(start, simplifyMoves(moves))).toEqual(applyMoves(start, moves));
});
