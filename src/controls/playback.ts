import { CubeHistory } from '../core/history';
import { invertMove } from '../core/notation';
import type { CubeState, Move } from '../core/types';
import { expandPlan } from '../solver/solution-manager';
import type { LessonPlan } from '../solver/stages';

type PlaybackPort = {
  show: (state: CubeState) => void;
  animate: (move: Move) => Promise<void>;
  changed: () => void;
  delay: (newStage: boolean) => number;
};

export class Playback {
  private cursor = 0;
  private activeRun = 0;
  private timer?: { id: ReturnType<typeof setTimeout>; finish: () => void };
  readonly steps;
  playing = false;
  busy = false;
  previewed = false;

  constructor(readonly plan: LessonPlan, private history: CubeHistory, private port: PlaybackPort) {
    this.steps = expandPlan(plan);
  }

  get index() { return this.cursor; }
  get current() { return this.steps[this.cursor]; }
  get previous() { return this.steps[this.cursor - 1]; }
  get complete() { return this.cursor === this.steps.length; }

  discardPreview() {
    if (!this.previewed) return;
    this.previewed = false;
    this.port.show(this.history.state);
  }

  async preview() {
    if (this.busy || this.playing || !this.current) return;
    const { move, before, after } = this.current;
    this.busy = true;
    this.previewed = false;
    this.port.changed();
    this.port.show(before);
    await this.port.animate(move);
    this.port.show(after);
    this.previewed = true;
    this.busy = false;
    this.port.changed();
  }

  async replay() {
    if (this.busy || this.playing || !this.previous) return;
    const { before, move } = this.previous;
    this.discardPreview();
    this.busy = true;
    this.port.changed();
    this.port.show(before);
    await this.port.animate(move);
    this.port.show(this.history.state);
    this.busy = false;
    this.port.changed();
  }

  async advance() {
    if (this.busy || !this.current) return;
    const { move } = this.current;
    this.busy = true;
    this.port.changed();
    if (!this.previewed) await this.port.animate(move);
    this.history.push(move);
    this.cursor++;
    this.previewed = false;
    this.busy = false;
    this.port.show(this.history.state);
    this.port.changed();
  }

  async back() {
    if (this.busy || this.playing || !this.previous) return;
    this.discardPreview();
    this.busy = true;
    this.port.changed();
    await this.port.animate(invertMove(this.previous.move));
    this.history.undo();
    this.cursor--;
    this.busy = false;
    this.port.show(this.history.state);
    this.port.changed();
  }

  pause() {
    if (!this.playing) return;
    this.playing = false;
    this.activeRun++;
    if (this.timer) {
      clearTimeout(this.timer.id);
      this.timer.finish();
      this.timer = undefined;
    }
    this.port.changed();
  }

  private wait(duration: number) {
    return new Promise<void>(finish => {
      this.timer = { id: setTimeout(() => { this.timer = undefined; finish(); }, duration), finish };
    });
  }

  async play() {
    if (this.busy || this.playing || this.complete) return;
    this.playing = true;
    const run = ++this.activeRun;
    this.port.changed();
    while (run === this.activeRun && this.current) {
      const stage = this.current.stage;
      await this.advance();
      if (run === this.activeRun && this.current) await this.wait(this.port.delay(stage !== this.current.stage));
    }
    if (run === this.activeRun) {
      this.playing = false;
      this.port.changed();
    }
  }
}
