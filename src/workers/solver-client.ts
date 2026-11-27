import type { CubeState } from '../core/types';
import type { LessonPlan, Method } from '../solver/stages';
import { solvePlan } from '../solver/solution-manager';
import SolverWorker from './solver.worker?worker&inline';
import type { Request, Response } from './solver.worker';

let worker: Worker | undefined;

export async function requestSolution(state: CubeState, method: Method): Promise<LessonPlan> {
  try {
    worker ??= new SolverWorker();
  } catch {
    return solvePlan(state, method);
  }
  const response = await new Promise<Response | null>(resolve => {
    const current = worker!;
    const finish = (result: Response | null) => {
      clearTimeout(timer);
      current.onmessage = null;
      current.onerror = null;
      if (!result) {
        current.terminate();
        worker = undefined;
      }
      resolve(result);
    };
    const timer = setTimeout(() => finish(null), 8000);
    current.onmessage = ({ data }: MessageEvent<Response>) => finish(data);
    current.onerror = event => {
      event.preventDefault();
      finish(null);
    };
    current.postMessage({ state, method } satisfies Request);
  });
  if (!response) return solvePlan(state, method);
  if ('error' in response) throw new Error(response.error);
  return response.plan;
}
