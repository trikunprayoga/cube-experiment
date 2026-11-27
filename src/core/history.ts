import { applyMove } from './cube-moves';
import { solvedState } from './cube-state';
import { invertMove } from './notation';
import type { CubeState, Move } from './types';

export class CubeHistory {
  private snapshots: CubeState[];
  private moves: Move[] = [];
  private position = 0;

  constructor(state: CubeState = solvedState()) {
    this.snapshots = [state];
  }

  get state() { return this.snapshots[this.position]; }
  get canUndo() { return this.position > 0; }
  get canRedo() { return this.position < this.moves.length; }
  get entries() { return this.moves.slice(0, this.position); }
  get undoMove() { return this.canUndo ? invertMove(this.moves[this.position - 1]) : undefined; }
  get redoMove() { return this.moves[this.position]; }

  push(move: Move) {
    const next = applyMove(this.state, move);
    this.moves.splice(this.position, this.moves.length - this.position, move);
    this.snapshots.splice(this.position + 1, this.snapshots.length - this.position - 1, next);
    this.position++;
  }

  undo() { if (this.canUndo) this.position--; }
  redo() { if (this.canRedo) this.position++; }
}
