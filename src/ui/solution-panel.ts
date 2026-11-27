import shortcuts from '../algorithms/shortcuts.json';
import { moveInstruction, moveLabel } from '../core/notation';
import { FACE_INFO } from '../core/types';
import type { Playback } from '../controls/playback';
import { METHOD_LABELS, type LessonPlan } from '../solver/stages';
import { countMoves } from '../solver/optimization/move-counter';
import { planMoves } from '../solver/solution-manager';
import { paintPlan, paintStagePills } from './algorithm-panel';
import { button, el, enable, pressed } from './dom';
import { icon } from './icons';

export type Target = 'screen' | 'physical';
export type Execution = 'step' | 'auto';
export const methodName = (plan: LessonPlan) => plan.method ? METHOD_LABELS[plan.method] : 'Acakan';

type GuideView = {
  target: Target;
  execution: Execution;
  pending?: LessonPlan;
  run?: Playback;
  comparison?: LessonPlan;
  loading?: 'solve' | 'compare';
  solved: boolean;
  hasScramble: boolean;
  reduced: boolean;
  busy: boolean;
};

function setText(id: string, text: string) {
  const node = el(id);
  if (node.textContent !== text) node.textContent = text;
}

let listedRun: Playback | undefined;
let listedIndex = -1;

export function paintGuide(view: GuideView) {
  const { target, execution, pending, run, loading, solved, hasScramble, comparison, reduced, busy } = view;
  const active = Boolean(run && !run.complete);
  const finishing = Boolean(run?.complete && run.plan.kind === 'solution');
  const physical = target === 'physical';
  const showingScrambleResult = Boolean(physical && run?.complete && run.plan.kind === 'scramble');

  el('idle-panel').hidden = Boolean(pending || active || finishing || loading === 'solve');
  el('orientation-panel').hidden = !pending;
  el('loading-panel').hidden = loading !== 'solve';
  el('run-panel').hidden = !active;
  el('finish-panel').hidden = !finishing;
  el('execution-field').hidden = physical;
  el('scramble-done').hidden = !showingScrambleResult;
  el('scramble-check').hidden = !physical;
  el('scramble-back').hidden = !physical;
  pressed('style-step', execution === 'step');
  pressed('style-auto', execution === 'auto');
  enable('solve', !solved && !busy && !active && !pending);
  setText('idle-hint', solved && physical ? 'Mulai dari Rubik fisik tersusun, lalu klik Acak.'
    : solved ? 'Klik Acak untuk mengacak instan, atau geser lapisan kubus secara langsung.'
    : physical ? 'Samakan susunan dan orientasi Rubikmu, lalu klik Selesaikan.'
    : hasScramble ? 'Kubus siap diselesaikan! Pilih metode di atas lalu tekan Selesaikan.'
    : 'Pilih metode di atas untuk menyelesaikan susunan kubus saat ini.');

  if (pending) {
    setText('orientation-context', pending.kind === 'scramble'
      ? 'Pastikan keenam sisi Rubikmu sudah tersusun rapi sebelum mengikuti acakan.'
      : 'Cek bahwa susunan Rubikmu sama dengan kubus di layar sebelum mengikuti solusi.');
  }

  if (run && active) paintPlayback(run, physical, execution, reduced);
  if (run && finishing) paintFinish(run, physical, comparison, loading === 'compare');
}

function paintPlayback(run: Playback, physical: boolean, execution: Execution, reduced: boolean) {
  const step = run.current!;
  const { title, detail } = moveInstruction(step.move);
  const progress = el<HTMLProgressElement>('progress');
  const auto = execution === 'auto';

  setText('plan-name', methodName(run.plan));
  setText('plan-progress', `${run.index} / ${run.steps.length} gerakan`);
  progress.max = run.steps.length;
  progress.value = run.index;
  paintStagePills(el('stage-pills'), run.plan, step.stage.id);
  setText('stage-title', step.stage.title);
  setText('stage-detail', step.stage.detail);
  setText('in-stage', `Langkah ${step.stepInStage} dari ${step.stageLength}`);
  const moveBadge = el('move-code');
  moveBadge.dataset.color = step.move.face;
  setText('move-code', moveLabel(step.move));
  setText('step-title', title);
  setText('step-detail', detail);
  el('preview-note').hidden = !run.previewed;
  el('step-actions').hidden = auto;
  el('auto-actions').hidden = !auto;
  el('auto-replay').hidden = !auto;
  el('mismatch').hidden = !physical && !reduced;
  setText('mismatch', physical ? 'Posisiku berbeda' : 'Cek sebelum dan sesudah');
  el('run-switch').hidden = physical;
  setText('run-switch', auto ? 'Mode langkah' : 'Putar otomatis');
  setText('play-text', run.playing ? 'Jeda' : run.index ? 'Lanjutkan' : 'Putar');
  const playIcon = el('play-icon');
  const name = run.playing ? 'pause' : 'play';
  if (playIcon.dataset.current !== name) {
    playIcon.dataset.current = name;
    playIcon.innerHTML = icon(name);
  }
  enable('preview-move', !run.busy);
  enable('confirm-move', !run.busy);
  enable('toggle-play', run.playing || !run.busy);
  enable('next-move', !run.playing && !run.busy);
  enable('previous-move', Boolean(run.previous) && !run.playing && !run.busy);
  enable('auto-replay', Boolean(run.previous) && !run.playing && !run.busy);
  enable('stop', !run.busy);
  enable('run-switch', !run.busy && !run.playing);
  enable('mismatch', !run.busy && !run.playing);
  const target = step.part.target ?? step.stage.target;
  el('see-stage').hidden = target === step.move.face || run.plan.kind === 'scramble';
  setText('see-stage', `Lihat target ${FACE_INFO[target].color}`);
  el('stage-check').hidden = !physical || !run.previous || step.stepInStage !== 1;
  enable('stage-check', !run.busy);
  setText('algorithm-title', run.plan.kind === 'scramble' ? 'Lihat urutan acakan' : 'Lihat semua tahap & rumus');

  const note = el('case-note');
  const shortcut = step.part.shortcut;
  const known = run.plan.method === 'cfop'
    ? shortcuts.find(entry => step.part.title.includes(entry.name)) : undefined;
  const body = shortcut?.detail ?? known?.note ?? step.part.note;
  const heading = shortcut?.title ?? step.part.title;
  note.hidden = !body && run.plan.kind === 'scramble';
  if (note.dataset.heading !== heading || note.dataset.body !== (body ?? '')) {
    const label = document.createElement('strong');
    label.textContent = heading;
    note.replaceChildren(label, body ?? '');
    note.dataset.heading = heading;
    note.dataset.body = body ?? '';
  }

  if (listedRun !== run || listedIndex !== run.index) {
    paintPlan(el('algorithm-body'), run.plan, run.index);
    listedRun = run;
    listedIndex = run.index;
  }
}

function paintFinish(run: Playback, physical: boolean, other: LessonPlan | undefined, waiting: boolean) {
  setText('finish-title', 'Kubus tersusun!');
  setText('finish-detail', `${methodName(run.plan)} · ${run.steps.length} gerakan`);
  const list = document.createElement('ul');
  list.className = 'finish-stages';
  for (const stage of run.plan.stages) {
    const row = document.createElement('li');
    const title = document.createElement('span');
    title.textContent = stage.title;
    const moves = stage.parts.reduce((sum, part) => sum + countMoves(part.moves), 0);
    const detail = document.createElement('span');
    detail.textContent = moves ? `${moves} gerakan` : 'Sudah sesuai';
    row.append(title, detail);
    list.append(row);
  }
  el('finish-stages').replaceChildren(list);
  el('compare').hidden = Boolean(other);
  enable('compare', !waiting);
  button('compare').lastChild!.textContent = waiting ? ' Membandingkan…' : 'Bandingkan metode';
  el('finish-check').hidden = !physical;
  el('finish-back').hidden = !physical || !run.previous;
  el('try-other').hidden = !other || physical;
  setText('try-other', other ? `Putar ${methodName(other)} dari posisi yang sama` : '');
  const box = el('compare-result');
  box.hidden = !other;
  if (other) {
    const first = document.createElement('p');
    const second = document.createElement('p');
    const extra = document.createElement('p');
    first.textContent = `${methodName(run.plan)}: ${run.steps.length} gerakan`;
    second.textContent = `${methodName(other)}: ${countMoves(planMoves(other))} gerakan`;
    extra.textContent = 'Dihitung dari posisi yang sama. Putaran 180° dihitung satu gerakan.';
    box.replaceChildren(first, second, extra);
  }
}
