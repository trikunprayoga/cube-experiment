import type { CubeState } from '../core/types';
import { solvePlan } from '../solver/solution-manager';
import type { Method, LessonPlan } from '../solver/stages';

export type Request = { state: CubeState; method: Method };
export type Response = { plan: LessonPlan } | { error: string };

self.onmessage = ({ data }: MessageEvent<Request>) => {
  try {
    self.postMessage({ plan: solvePlan(data.state, data.method) } satisfies Response);
  } catch (error) {
    self.postMessage({ error: error instanceof Error ? error.message : String(error) } satisfies Response);
  }
};
