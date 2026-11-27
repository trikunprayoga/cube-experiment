import { applyMove } from '../core/cube-moves';
import { isSolved, solvedState } from '../core/cube-state';
import { validateState } from '../core/validator';
import type { CubeState, Move } from '../core/types';
import { solveBeginner } from './beginner/beginner-solver';
import { solveCfop } from './cfop/cfop-solver';
import { LessonBuilder, type LessonPart, type LessonPlan, type Method, type Stage } from './stages';

export function solvePlan(initial: CubeState, method: Method): LessonPlan {
  validateState(initial);
  const lesson = new LessonBuilder(initial);
  if (method === 'beginner') solveBeginner(lesson);
  else solveCfop(lesson);
  if (!isSolved(lesson.state)) throw new Error('Rangkaian hasil belum menyelesaikan kubus.');
  return { kind: 'solution', method, initial, stages: lesson.stages };
}

export function scramblePlan(moves: readonly Move[]): LessonPlan {
  return { kind: 'scramble', initial: solvedState(), stages: [{
    id: 'scramble', title: 'Ikuti acakan', target: 'F',
    detail: 'Mulai dari kubus tersusun dan lakukan putaran sesuai urutan.',
    parts: [{ title: 'Urutan acakan', moves }],
  }] };
}

export type LessonStep = {
  move: Move;
  stage: Stage;
  part: LessonPart;
  stepInStage: number;
  stageLength: number;
  before: CubeState;
  after: CubeState;
};

export function expandPlan(plan: LessonPlan): LessonStep[] {
  let before = plan.initial;
  return plan.stages.flatMap(stage => {
    let stepInStage = 0;
    const stageLength = stage.parts.reduce((sum, part) => sum + part.moves.length, 0);
    return stage.parts.flatMap(part => part.moves.map(move => {
      const after = applyMove(before, move);
      const step = { stage, part, move, stepInStage: ++stepInStage, stageLength, before, after };
      before = after;
      return step;
    }));
  });
}

export const planMoves = (plan: LessonPlan) => plan.stages.flatMap(stage => stage.parts.flatMap(part => part.moves));
