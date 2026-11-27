import { expect, it } from 'vitest';
import { Playback } from '../../src/controls/playback';
import { CubeHistory } from '../../src/core/history';
import { applyMoves } from '../../src/core/cube-moves';
import { isSolved, solvedState } from '../../src/core/cube-state';
import { invertMove, parseMoves } from '../../src/core/notation';
import type { CubeState, Move } from '../../src/core/types';
import { planMoves, scramblePlan, solvePlan } from '../../src/solver/solution-manager';

it('mengulang peragaan tanpa komit, lalu mengonfirmasi dan membalik sekali', async () => {
  const moves = parseMoves("R' F2");
  const plan = scramblePlan(moves);
  const history = new CubeHistory(plan.initial);
  const animated: Move[] = [];
  let visible: CubeState = history.state;
  const playback = new Playback(plan, history, {
    show: state => { visible = state; },
    animate: async move => { animated.push(move); },
    changed: () => {},
    delay: () => 0,
  });

  await playback.preview();
  expect(playback.index).toBe(0);
  expect(isSolved(history.state)).toBe(true);
  expect(visible).not.toEqual(history.state);
  await playback.preview();
  expect(animated).toEqual([moves[0], moves[0]]);
  expect(playback.index).toBe(0);

  await playback.advance();
  expect(playback.index).toBe(1);
  expect(animated).toHaveLength(2);
  expect(history.entries).toEqual([moves[0]]);
  expect(history.state).toEqual(visible);
  await playback.back();
  expect(animated.at(-1)).toEqual(invertMove(moves[0]));
  expect(playback.index).toBe(0);
  expect(isSolved(history.state)).toBe(true);
  expect(visible).toEqual(history.state);
});

it('menjeda di akhir putaran yang sedang berlangsung dan tidak menerapkan input dobel', async () => {
  const plan = scramblePlan(parseMoves('R U F'));
  const history = new CubeHistory(plan.initial);
  let release!: () => void;
  let calls = 0;
  const playback = new Playback(plan, history, {
    show: () => {},
    changed: () => {},
    delay: () => 0,
    animate: () => {
      calls++;
      return new Promise<void>(resolve => { release = resolve; });
    },
  });

  const firstPlay = playback.play();
  expect(playback.busy).toBe(true);
  await playback.advance();
  expect(calls).toBe(1);
  playback.pause();
  expect(playback.index).toBe(0);
  release();
  await firstPlay;
  expect(playback.index).toBe(1);
  expect(calls).toBe(1);
  expect(playback.playing).toBe(false);
});

it('membandingkan kedua metode pada snapshot yang sama, termasuk putaran tambahan', () => {
  const initial = applyMoves(solvedState(), parseMoves("B U R' D2 U2 L F R2 B' D R"));
  const classic = solvePlan(initial, 'beginner');
  const cfop = solvePlan(initial, 'cfop');
  expect(classic.initial).toEqual(cfop.initial);
  expect(classic.stages.map(stage => stage.id)).not.toEqual(cfop.stages.map(stage => stage.id));
  expect(isSolved(applyMoves(initial, planMoves(classic)))).toBe(true);
  expect(isSolved(applyMoves(initial, planMoves(cfop)))).toBe(true);
});
