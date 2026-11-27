import { describe, expect, it } from 'vitest';
import { applyMoves } from '../../src/core/cube-moves';
import { isPieceSolved, isSolved, solvedState } from '../../src/core/cube-state';
import { findCross } from '../../src/solver/cfop/cross';
import { PLL_EDGES } from '../../src/solver/cfop/pll';
import { parseMoves } from '../../src/core/notation';
import { OLL_CORNERS } from '../../src/solver/cfop/oll';
import { planMoves, solvePlan } from '../../src/solver/solution-manager';
import { CROSS, FIRST_TWO, UPPER_CORNERS } from '../../src/solver/stages';
import { permutations, randomStates, scrambledStates } from '../fixtures';

describe('CFOP 2-look', () => {
  it('menyelesaikan 100 acakan dan 100 snapshot independen dengan invariant tahap', () => {
    for (const initial of [...scrambledStates(100), ...randomStates(100)]) {
      const plan = solvePlan(initial, 'cfop');
      let state = initial;
      const targets = [CROSS, FIRST_TWO, FIRST_TWO, FIRST_TWO, [...FIRST_TWO, ...UPPER_CORNERS]];
      plan.stages.forEach((stage, index) => {
        state = applyMoves(state, stage.parts.flatMap(part => part.moves));
        for (const piece of targets[index] ?? []) expect(isPieceSolved(state, ...piece), stage.id).toBe(true);
        if (index >= 2) expect(state.edges.slice(0, 4).every(code => code % 2 === 0)).toBe(true);
        if (index >= 3) expect(state.corners.slice(0, 4).every(code => code % 3 === 0)).toBe(true);
      });
      expect(isSolved(state)).toBe(true);
    }
    expect(planMoves(solvePlan(solvedState(), 'cfop'))).toEqual([]);
  });

  it('mengenali semua 27 arah sudut atas dengan paling banyak satu rumus utama', () => {
    expect(new Set(OLL_CORNERS.filter(action => action.moves.length > 1).map(action => action.name)).size).toBe(7);
    const solved = solvedState();
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) for (let c = 0; c < 3; c++) {
      const twists = [a, b, c, (9 - a - b - c) % 3];
      const initial = { ...solved, corners: solved.corners.map((code, i) => code + (twists[i] ?? 0)) };
      const plan = solvePlan(initial, 'cfop');
      const group = plan.stages.find(stage => stage.id === 'oll-corners')!.parts[0];
      if (group) expect(group.title).not.toContain('+');
      expect(isSolved(applyMoves(initial, planMoves(plan)))).toBe(true);
    }
  });

  it('mengenali kedua pertukaran ganda rusuk dengan satu algoritma', () => {
    expect([...new Set(PLL_EDGES.map(action => action.name))]).toEqual(['Siklus tiga rusuk', 'H-perm', 'Z-perm']);
    const solved = solvedState();
    for (const [permutation, title] of [
      [[2, 3, 0, 1], 'H-perm'], [[1, 0, 3, 2], 'Z-perm'], [[3, 2, 1, 0], 'Z-perm'],
    ] as const) {
      const initial = { ...solved, edges: [...permutation.map(slot => slot * 2), ...solved.edges.slice(4)] };
      const plan = solvePlan(initial, 'cfop');
      expect(plan.stages.at(-1)!.parts[0].title).toBe(title);
      expect(isSolved(applyMoves(initial, planMoves(plan)))).toBe(true);
    }
  });

  it('menyelesaikan 288 permutasi dan delapan pola orientasi rusuk lapisan terakhir', () => {
    const solved = solvedState();
    const upper = permutations([0, 1, 2, 3]);
    const parity = (positions: readonly number[]) => positions.reduce((sum, here, i) =>
      sum + positions.slice(i + 1).filter(next => next < here).length, 0) % 2;
    const fixtures = upper.flatMap(edges => upper.filter(corners => parity(edges) === parity(corners))
      .map(corners => ({
        edges: [...edges.map(slot => slot * 2), ...solved.edges.slice(4)],
        corners: [...corners.map(slot => slot * 3), ...solved.corners.slice(4)],
      })));
    expect(fixtures).toHaveLength(288);
    for (let mask = 0; mask < 16; mask++) {
      const orientations = [0, 1, 2, 3].map(bit => (mask >>> bit) & 1);
      if (orientations.reduce((sum, angle) => sum + angle, 0) % 2 !== 0) continue;
      fixtures.push({ corners: [...solved.corners],
        edges: solved.edges.map((code, i) => code + (orientations[i] ?? 0)) });
    }
    for (const initial of fixtures) {
      for (const method of ['beginner', 'cfop'] as const) {
        const plan = solvePlan(initial, method);
        expect(isSolved(applyMoves(initial, planMoves(plan)))).toBe(true);
      }
    }
  });

  it('memberi cross terpendek pada contoh sederhana dan batas delapan putaran pada sampel', () => {
    expect(findCross(applyMoves(solvedState(), parseMoves('R2')))).toEqual(parseMoves('R2'));
    for (const initial of scrambledStates(60)) {
      expect(findCross(initial).length).toBeLessThanOrEqual(8);
    }
  });
});
