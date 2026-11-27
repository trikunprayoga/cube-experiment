import { describe, expect, it } from 'vitest';
import { applyMoves } from '../../src/core/cube-moves';
import { ARITY, isPieceSolved, isSolved, solvedState } from '../../src/core/cube-state';
import { planMoves, solvePlan } from '../../src/solver/solution-manager';
import { CROSS, FIRST_TWO, UPPER_CORNERS, WHITE_LAYER } from '../../src/solver/stages';
import { randomStates, scrambledStates } from '../fixtures';

describe('Klasik', () => {
  it('menyelesaikan 100 acakan dan 100 snapshot independen dengan invariant tahap', () => {
    for (const initial of [...scrambledStates(100), ...randomStates(100)]) {
      const plan = solvePlan(initial, 'beginner');
      let state = initial;
      const targets = [CROSS, WHITE_LAYER, FIRST_TWO, FIRST_TWO, FIRST_TWO,
        [...FIRST_TWO, ...UPPER_CORNERS]];
      plan.stages.forEach((stage, index) => {
        state = applyMoves(state, stage.parts.flatMap(part => part.moves));
        for (const piece of targets[index] ?? []) expect(isPieceSolved(state, ...piece), stage.id).toBe(true);
        if (index >= 3) expect(state.edges.slice(0, 4).every(code => code % ARITY.edges === 0)).toBe(true);
        if (index >= 4) expect(state.corners.slice(0, 4).every(code => code % ARITY.corners === 0)).toBe(true);
      });
      expect(isSolved(state)).toBe(true);
    }
  });

  it('melewati tahap yang sudah selesai', () => {
    expect(planMoves(solvePlan(solvedState(), 'beginner'))).toEqual([]);
  });
});
