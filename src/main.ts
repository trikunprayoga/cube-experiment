import '@fontsource-variable/dm-sans/wght.css';
import './styles/themes.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/components.css';
import './styles/responsive.css';

import { CubeHistory } from './core/history';
import { invertMove, moveInstruction, moveLabel, sameMove } from './core/notation';
import { createScramble } from './core/scramble';
import { isSolved, solvedState, stateKey } from './core/cube-state';
import type { CubeState, Face, Move } from './core/types';
import { bindKeyboard } from './controls/keyboard';
import { bindPointer, type DragMode } from './controls/pointer';
import { Playback } from './controls/playback';
import { scramblePlan } from './solver/solution-manager';
import type { LessonPlan, Method } from './solver/stages';
import { savePreferences, stepDelay, turnDuration, type Speed } from './storage/preferences';
import { paintCubeNet } from './ui/algorithm-panel';
import { bindDialogs, button, closeDialog, el, enable, pressed, showDialog } from './ui/dom';
import { icon, mountIcons } from './ui/icons';
import { paintHistory } from './ui/move-history';
import { mountSettings } from './ui/settings';
import { initSoundSystem, playSoftTick, playSolvedChime, playTurnSound } from './ui/sound';
import { paintGuide, type Execution, type Target } from './ui/solution-panel';
import { mountMoveKeys } from './ui/toolbar';
import type { CameraPreset } from './viewer/camera';
import { CubeViewer } from './viewer/cube-viewer';
import { moveArrow } from './viewer/highlighting';
import { requestSolution } from './workers/solver-client';

type WorkbenchPanel = 'solve' | 'keypad' | 'net' | 'history';
type MobileView = 'play' | WorkbenchPanel;

initSoundSystem();

const histories = { screen: new CubeHistory(), physical: new CubeHistory() };
const viewer = new CubeViewer(el('scene'));
const viewport = el('viewer');
const prefs = mountSettings(() => {
  syncEnvironmentPrefs();
  paint();
});
const paintMoveKeys = mountMoveKeys(
  move => { void manualTurn(move); },
  {
    onHover: face => {
      if (!active() && !pending) viewer.previewFace(face);
    },
    onFocusFace: face => {
      playSoftTick(prefs.sound);
      viewer.camera.lookAt(face);
    },
  },
);

let target: Target = 'screen';
let choice: Execution = 'auto';
let dragMode: DragMode = 'layer';
let activePanel: WorkbenchPanel = 'solve';
let mobileView: MobileView = 'play';
let actionBusy = false;
let loading: 'solve' | 'compare' | undefined;
let run: Playback | undefined;
let pending: LessonPlan | undefined;
let scramble: readonly Move[] = [];
let proposedScramble: readonly Move[] | undefined;
let comparison: LessonPlan | undefined;
let checkAfter = false;
let lastMoveCount = 0;
let bumpTimer: ReturnType<typeof setTimeout> | undefined;

// Live manual solve stopwatch state (screen mode)
let timerArmed = false;
let timerStartAt: number | undefined;
let timerFinalMs: number | undefined;
let timerTickId: ReturnType<typeof setInterval> | undefined;
let manualStartMoves = 0;

const history = () => histories[target];
const execution = (): Execution => target === 'physical' ? 'step' : choice;
const busy = () => Boolean(actionBusy || run?.busy || loading);
const active = () => Boolean(run && !run.complete);
const idle = () => !active() && !pending && !busy() && !run?.playing;

const presetButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-cam]'));
const speedButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-speed]'));
const desktopPanelTabs = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-panel-tab]'));
const mobileTabs = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-mobile-tab]'));
const workbenchBody = el('workbench-body');

const panelElements: Record<WorkbenchPanel, HTMLElement> = {
  solve: el('panel-solve'),
  keypad: el('manual-controls'),
  net: el('live-net-drawer'),
  history: el('history'),
};

function selectPanel(panel: WorkbenchPanel, openOnMobile = true) {
  if (target === 'physical' && (panel === 'keypad' || panel === 'history')) {
    panel = 'solve';
  }
  activePanel = panel;
  if (openOnMobile) mobileView = panel;
  workbenchBody.scrollTop = 0;
}

function setMobileView(view: MobileView) {
  if (view === 'play') {
    mobileView = 'play';
    paint();
    return;
  }
  selectPanel(view, true);
  paint();
}

function formatDuration(ms: number, tenths = false): string {
  const totalSec = Math.floor(ms / 1000);
  const mins = String(Math.floor(totalSec / 60)).padStart(2, '0');
  const secs = String(totalSec % 60).padStart(2, '0');
  if (!tenths) return `${mins}:${secs}`;
  const d = Math.floor((ms % 1000) / 100);
  return `${mins}:${secs}.${d}`;
}

function stopTimerInterval() {
  if (timerTickId !== undefined) {
    clearInterval(timerTickId);
    timerTickId = undefined;
  }
}

function clearTimer() {
  stopTimerInterval();
  timerArmed = false;
  timerStartAt = undefined;
  timerFinalMs = undefined;
}

function armTimerAfterScramble(baseMoves: number) {
  clearTimer();
  timerArmed = true;
  manualStartMoves = baseMoves;
}

function startTimerIfArmed() {
  if (!timerArmed || timerStartAt !== undefined || timerFinalMs !== undefined) return;
  timerStartAt = performance.now();
  stopTimerInterval();
  timerTickId = setInterval(paintTimer, 100);
}

function finishTimer(): number | undefined {
  if (timerStartAt === undefined) {
    clearTimer();
    return undefined;
  }
  const elapsed = Math.max(100, Math.round(performance.now() - timerStartAt));
  stopTimerInterval();
  timerStartAt = undefined;
  timerArmed = false;
  timerFinalMs = elapsed;
  return elapsed;
}

function paintTimer() {
  const pill = el('solve-timer');
  const label = el('timer-text');
  const show = target === 'screen' && !active() && !pending && (timerArmed || timerStartAt !== undefined || timerFinalMs !== undefined);
  pill.hidden = !show;
  if (!show) return;

  if (timerFinalMs !== undefined) {
    pill.dataset.running = 'false';
    pill.dataset.done = 'true';
    label.textContent = formatDuration(timerFinalMs, true);
  } else if (timerStartAt !== undefined) {
    pill.dataset.running = 'true';
    pill.dataset.done = 'false';
    label.textContent = formatDuration(performance.now() - timerStartAt, true);
  } else {
    pill.dataset.running = 'false';
    pill.dataset.done = 'false';
    label.textContent = '00:00';
  }
}

function syncEnvironmentPrefs() {
  document.documentElement.dataset.theme = prefs.theme;
  const themeMeta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (themeMeta) themeMeta.content = prefs.theme === 'dark' ? '#161311' : '#F4EFE6';

  pressed('toggle-sound', prefs.sound);
  const soundIcon = el('sound-icon');
  const desiredSoundIcon = prefs.sound ? 'volume' : 'mute';
  if (soundIcon.dataset.current !== desiredSoundIcon) {
    soundIcon.dataset.current = desiredSoundIcon;
    soundIcon.innerHTML = icon(desiredSoundIcon);
  }

  const isDark = prefs.theme === 'dark';
  pressed('toggle-theme', isDark);
  const themeIcon = el('theme-icon');
  const desiredThemeIcon = isDark ? 'sun' : 'moon';
  if (themeIcon.dataset.current !== desiredThemeIcon) {
    themeIcon.dataset.current = desiredThemeIcon;
    themeIcon.innerHTML = icon(desiredThemeIcon);
  }

  const soundCheck = document.getElementById('sound-enabled') as HTMLInputElement | null;
  const darkCheck = document.getElementById('dark-theme') as HTMLInputElement | null;
  if (soundCheck) soundCheck.checked = prefs.sound;
  if (darkCheck) darkCheck.checked = isDark;
}

function syncSpeedPills() {
  speedButtons.forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.speed === prefs.speed));
  });
}

function setSpeed(next: Speed) {
  prefs.speed = next;
  el<HTMLSelectElement>('speed').value = next;
  savePreferences(prefs);
  syncSpeedPills();
}

function triggerCelebrate() {
  viewer.celebrate(prefs.reduced);
  playSolvedChime(prefs.sound);
}

async function turnWithFeedback(move: Move, duration: number) {
  playTurnSound(prefs.sound, move, duration);
  paintMoveKeys.flash(move);
  await viewer.turn(move, duration);
}

viewer.camera.onUpdate((preset?: CameraPreset) => {
  presetButtons.forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.cam === preset));
  });
});

function notice(message = '', error = false) {
  const node = el('notice');
  node.hidden = !message;
  node.textContent = message;
  node.dataset.tone = error ? 'error' : 'normal';
}

function syncPanels(physical: boolean, solved: boolean) {
  if (physical && (activePanel === 'keypad' || activePanel === 'history')) {
    activePanel = 'solve';
  }
  if (physical && (mobileView === 'keypad' || mobileView === 'history')) {
    mobileView = 'solve';
  }

  document.body.dataset.panel = activePanel;
  document.body.dataset.mobileView = mobileView;

  (Object.keys(panelElements) as WorkbenchPanel[]).forEach(key => {
    panelElements[key].hidden = key !== activePanel;
  });

  desktopPanelTabs.forEach(btn => {
    const key = btn.dataset.panelTab as WorkbenchPanel;
    const disabled = physical && (key === 'keypad' || key === 'history');
    btn.disabled = disabled;
    btn.setAttribute('aria-pressed', String(key === activePanel));
  });

  mobileTabs.forEach(btn => {
    const key = btn.dataset.mobileTab as MobileView;
    const disabled = physical && (key === 'keypad' || key === 'history');
    btn.disabled = disabled;
    btn.setAttribute('aria-pressed', String(key === mobileView));
  });

  const hasSolveBadge = active() || Boolean(pending) || (!solved && !physical);
  el('solve-tab-dot').hidden = !hasSolveBadge || mobileView === 'solve';
  el('quick-solve').hidden = physical || solved || active() || Boolean(pending) || mobileView === 'solve';
}

function paint() {
  const state = history().state;
  const solved = isSolved(state);
  const physical = target === 'physical';
  const manual = !physical && !busy() && !pending && !run?.playing && (!active() || execution() === 'step');
  const current = active() ? run?.current : undefined;
  const moveCount = history().entries.length;

  document.body.dataset.lesson = String(active() || Boolean(pending));
  syncPanels(physical, solved);

  pressed('mode-screen', !physical);
  pressed('mode-physical', physical);
  pressed('drag-layer', dragMode === 'layer');
  pressed('drag-orbit', dragMode === 'orbit');
  el('drag-toggle').hidden = !manual;
  el('viewer-tip').hidden = manual;
  el('interaction-hint').hidden = physical || active();
  el('guide-subtitle').textContent = physical
    ? 'Ikuti langkah demi langkah bersama Rubik di tanganmu'
    : 'Pilih metode & ikuti solusi dari posisi kubus saat ini';

  const counterNode = el('move-counter');
  counterNode.textContent = `${moveCount} gerakan`;
  if (moveCount !== lastMoveCount) {
    lastMoveCount = moveCount;
    clearTimeout(bumpTimer);
    counterNode.dataset.bump = 'true';
    bumpTimer = setTimeout(() => { counterNode.dataset.bump = 'false'; }, 180);
  }
  paintTimer();

  for (const id of ['mode-screen', 'mode-physical']) enable(id, !busy() && !run?.playing);
  for (const id of ['scramble', 'reset', 'replay-scramble', 'animate-scramble', 'quick-solve']) enable(id, idle());
  enable('open-net', !busy() && !run?.playing);
  el('replay-scramble').hidden = !scramble.length;
  el('animate-scramble').hidden = physical || !scramble.length || active();
  el('history-controls').hidden = physical;
  enable('undo', idle() && history().canUndo);
  enable('redo', idle() && history().canRedo);
  enable('reset', idle() && !solved);

  el('cube-status').dataset.solved = String(solved && !run?.previewed && !pending);
  const cubeLabel = pending ? 'Posisi acuan' : run?.previewed ? 'Peragaan' : solved ? 'Tersusun' : 'Belum tersusun';
  el('cube-status-text').textContent = cubeLabel;
  viewport.dataset.manual = String(manual);
  viewport.dataset.dragMode = manual ? dragMode : 'orbit';
  if (current) {
    viewer.previewFace(undefined);
    viewer.previewSlice(undefined);
  }
  viewer.highlight(current ? { move: current.move, pieces: current.part.subjects } : undefined);
  el('turn-mark').hidden = !current;
  if (current) {
    el('turn-arrow').innerHTML = icon(moveArrow(current.move));
    el('turn-label').textContent = moveLabel(current.move);
  }

  if (activePanel === 'net') {
    paintCubeNet(el('inline-net'), state, face => {
      playSoftTick(prefs.sound);
      viewer.camera.lookAt(face);
    });
  }

  syncSpeedPills();
  paintMoveKeys(manual, current?.move);
  if (activePanel === 'history' && !physical) {
    paintHistory(el('history-body'), history().entries, scramble);
  }
  paintGuide({
    target,
    execution: execution(),
    pending,
    run,
    comparison,
    loading,
    solved,
    hasScramble: Boolean(scramble.length),
    reduced: prefs.reduced,
    busy: busy(),
  });
}

function clearRun() {
  run?.pause();
  run?.discardPreview();
  run = undefined;
  comparison = undefined;
}

function chooseTarget(next: Target) {
  if (target === next || busy() || run?.playing) return;
  playSoftTick(prefs.sound);
  clearRun();
  clearTimer();
  pending = undefined;
  proposedScramble = undefined;
  target = next;
  if (next === 'physical') selectPanel('solve', true);
  notice();
  viewer.show(history().state);
  viewer.camera.home();
  paint();
}

function registerPlan(plan: LessonPlan, startAuto = execution() === 'auto') {
  clearRun();
  clearTimer();
  pending = undefined;
  selectPanel('solve', true);
  if (plan.kind === 'scramble' || stateKey(plan.initial) !== stateKey(history().state)) {
    histories[target] = new CubeHistory(plan.initial);
  }
  viewer.camera.home();
  viewer.show(history().state);
  let celebratedPlan = false;
  run = new Playback(plan, history(), {
    show: state => viewer.show(state),
    animate: move => turnWithFeedback(move, turnDuration(prefs)),
    changed: () => {
      paint();
      if (!celebratedPlan && run?.complete && run.plan.kind === 'solution' && isSolved(history().state)) {
        celebratedPlan = true;
        triggerCelebrate();
      }
    },
    delay: newStage => stepDelay(prefs, newStage),
  });
  paint();
  if (startAuto) void run.play();
}

function offerPlan(plan: LessonPlan) {
  if (target === 'screen') {
    registerPlan(plan);
    return;
  }
  clearRun();
  pending = plan;
  selectPanel('solve', true);
  viewer.camera.home();
  viewer.show(plan.initial);
  paint();
}

async function applyScreenScramble(moves: readonly Move[]) {
  if (!idle()) return;
  clearRun();
  pending = undefined;
  scramble = moves;
  const nextHistory = new CubeHistory(solvedState());
  for (const move of moves) nextHistory.push(move);
  histories.screen = nextHistory;
  armTimerAfterScramble(nextHistory.entries.length);

  actionBusy = true;
  paint();
  if (!prefs.reduced && moves.length) {
    const sample = moves.slice(-3);
    for (const move of sample) {
      await turnWithFeedback(move, 95);
    }
  } else {
    playTurnSound(prefs.sound, moves[0], 95);
  }
  viewer.show(histories.screen.state);
  actionBusy = false;
  notice('Kubus diacak (20 gerakan). Susun sendiri atau buka Solusi!');
  paint();
}

function offerScramble(moves: readonly Move[], animateStepByStep = false) {
  if (!idle()) return;
  notice();
  if (target === 'physical') {
    proposedScramble = moves;
    offerPlan(scramblePlan(moves));
    return;
  }
  if (animateStepByStep) {
    scramble = moves;
    registerPlan(scramblePlan(moves), execution() === 'auto');
    return;
  }
  void applyScreenScramble(moves);
}

function startPending() {
  if (!pending) return;
  if (pending.kind === 'scramble' && proposedScramble) scramble = proposedScramble;
  proposedScramble = undefined;
  registerPlan(pending, false);
}

function cancelPending() {
  pending = undefined;
  proposedScramble = undefined;
  viewer.show(history().state);
  paint();
}

async function manualTurn(move: Move) {
  if (target !== 'screen' || busy() || pending || run?.playing) return;
  if (run && !run.complete) {
    if (execution() === 'auto') return;
    if (sameMove(move, run.current!.move)) {
      await run.advance();
      return;
    }
    notice('Susunan berubah. Tekan Hitung & Selesaikan untuk menghitung ulang dari posisi baru.');
  } else notice();

  const wasSolved = isSolved(history().state);
  clearRun();
  if (!wasSolved) startTimerIfArmed();
  else if (timerFinalMs !== undefined) clearTimer();

  actionBusy = true;
  paint();
  await turnWithFeedback(move, turnDuration(prefs));
  history().push(move);
  viewer.show(history().state);
  actionBusy = false;

  const nowSolved = isSolved(history().state);
  if (!wasSolved && nowSolved) {
    const elapsed = finishTimer();
    triggerCelebrate();
    if (elapsed !== undefined) {
      const playerMoves = Math.max(1, history().entries.length - manualStartMoves);
      notice(`Luar biasa! Kamu menyusun kubus dalam ${playerMoves} gerakan (${formatDuration(elapsed, true)}).`);
    } else {
      notice('Kubus kembali tersusun rapi!');
    }
  }
  paint();
}

async function navigateHistory(direction: 'undo' | 'redo') {
  if (!idle() || target !== 'screen') return;
  const h = history();
  const move = direction === 'undo' ? h.undoMove : h.redoMove;
  if (!move) return;
  clearRun();
  notice();
  actionBusy = true;
  paint();
  await turnWithFeedback(move, turnDuration(prefs));
  h[direction]();
  viewer.show(h.state);
  actionBusy = false;
  paint();
}

function reset() {
  if (!idle() || target !== 'screen') return;
  playSoftTick(prefs.sound);
  clearRun();
  clearTimer();
  histories.screen = new CubeHistory();
  viewer.show(history().state);
  viewer.camera.home();
  notice(scramble.length ? 'Kubus dikembalikan ke posisi tersusun. Acakan terakhir masih bisa diulang.' : '');
  paint();
}

async function calculate(compare = false) {
  if (!idle() || (compare && run?.plan.kind !== 'solution')) return;
  const method = document.querySelector<HTMLInputElement>('input[name="method"]:checked')!.value as Method;
  const initial = compare ? run!.plan.initial : history().state;
  if (!compare && isSolved(initial)) return;
  const selected = compare ? run!.plan.method === 'cfop' ? 'beginner' : 'cfop' : method;
  playSoftTick(prefs.sound);
  notice();
  if (!compare) selectPanel('solve', true);
  loading = compare ? 'compare' : 'solve';
  paint();
  try {
    const plan = await requestSolution(initial, selected);
    loading = undefined;
    if (compare) comparison = plan;
    else offerPlan(plan);
  } catch (error) {
    notice(error instanceof Error ? error.message : 'Solusi belum dapat dihitung. Coba lagi.', true);
  } finally {
    loading = undefined;
    paint();
  }
}

function switchExecution() {
  if (target === 'physical' || busy() || run?.playing) return;
  choice = choice === 'auto' ? 'step' : 'auto';
  run?.discardPreview();
  paint();
}

function togglePlay(): boolean {
  if (!run || !active() || execution() !== 'auto') return false;
  if (run.playing) run.pause();
  else if (run.busy) return false;
  else void run.play();
  return true;
}

function next(): boolean {
  if (!active() || run!.busy || run!.playing) return false;
  void run!.advance();
  return true;
}

function previous(): boolean {
  if (!run?.previous || busy() || run.playing) return false;
  if (target === 'screen') void run.back();
  else {
    const inverse = invertMove(run.previous.move);
    el('back-instruction').textContent = `${moveInstruction(inverse).title} (${moveLabel(inverse)})`;
    showDialog('back-dialog');
  }
  return true;
}

function stop() {
  if (!run || busy()) return;
  clearRun();
  notice(target === 'physical'
    ? 'Panduan dihentikan pada langkah yang terakhir kamu konfirmasi.'
    : '');
  paint();
}

function paintCheck() {
  const current = run?.current;
  const snapshot: CubeState = checkAfter && current ? current.after : history().state;
  pressed('check-before', !checkAfter);
  pressed('check-after', checkAfter);
  el('check-options').hidden = !current;
  el('check-back').hidden = target !== 'physical' || !run?.previous;
  el('check-description').textContent = target === 'physical'
    ? 'Bandingkan keenam sisi dengan Rubik di tanganmu. Klik salah satu sisi untuk melihatnya di kubus 3D.'
    : current
      ? 'Bandingkan susunan sebelum dan sesudah gerakan, atau klik sisi untuk memutar kamera 3D.'
      : 'Periksa susunan keenam sisi kubus saat ini. Klik salah satu sisi untuk memfokuskan kamera 3D.';
  el('check-instruction').textContent = target === 'physical' && current
    ? checkAfter ? 'Kalau cocok setelah kamu memutar Rubik, kembali ke panduan lalu tekan Sudah.'
      : 'Ini posisi yang seharusnya terlihat sebelum putaran berikutnya.'
    : '';
  el('check-instruction').hidden = !el('check-instruction').textContent;
  paintCubeNet(el('check-net'), snapshot, (face: Face) => {
    closeDialog('check-dialog');
    playSoftTick(prefs.sound);
    viewer.camera.lookAt(face);
  });
}

function openCheck() {
  if (busy() || run?.playing) return;
  playSoftTick(prefs.sound);
  checkAfter = Boolean(run?.previewed);
  paintCheck();
  showDialog('check-dialog');
}

mountIcons();
syncEnvironmentPrefs();
bindDialogs();
bindPointer(
  viewport,
  viewer.camera,
  move => { void manualTurn(move); },
  () => dragMode,
  sliceFace => viewer.previewSlice(sliceFace),
);
bindKeyboard({
  turn: move => { void manualTurn(move); },
  play: () => {
    if (active() && execution() === 'step' && !run!.busy) { void run!.preview(); return true; }
    return togglePlay();
  },
  next,
  previous: () => active() && previous(),
});

presetButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    playSoftTick(prefs.sound);
    const cam = btn.dataset.cam as CameraPreset;
    if (cam === 'home') viewer.camera.home();
    else viewer.camera.lookAt(cam);
  });
});

speedButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    playSoftTick(prefs.sound);
    setSpeed(btn.dataset.speed as Speed);
  });
});
el('speed').addEventListener('change', syncSpeedPills);

desktopPanelTabs.forEach(btn => {
  btn.addEventListener('click', () => {
    playSoftTick(prefs.sound);
    selectPanel(btn.dataset.panelTab as WorkbenchPanel, true);
    paint();
  });
});

mobileTabs.forEach(btn => {
  btn.addEventListener('click', () => {
    playSoftTick(prefs.sound);
    setMobileView(btn.dataset.mobileTab as MobileView);
  });
});

button('minimize-sheet').onclick = () => {
  playSoftTick(prefs.sound);
  setMobileView('play');
};

button('quick-solve').onclick = () => {
  playSoftTick(prefs.sound);
  selectPanel('solve', true);
  paint();
};

button('toggle-sound').onclick = () => {
  prefs.sound = !prefs.sound;
  savePreferences(prefs);
  syncEnvironmentPrefs();
  if (prefs.sound) playTurnSound(true, { face: 'U', turns: 1 }, 140);
};

button('toggle-theme').onclick = () => {
  prefs.theme = prefs.theme === 'dark' ? 'light' : 'dark';
  savePreferences(prefs);
  syncEnvironmentPrefs();
  playSoftTick(prefs.sound);
};

button('drag-layer').onclick = () => { playSoftTick(prefs.sound); dragMode = 'layer'; paint(); };
button('drag-orbit').onclick = () => { playSoftTick(prefs.sound); dragMode = 'orbit'; paint(); };
button('open-net').onclick = openCheck;
button('mode-screen').onclick = () => chooseTarget('screen');
button('mode-physical').onclick = () => chooseTarget('physical');
button('scramble').onclick = () => offerScramble(createScramble());
button('replay-scramble').onclick = () => offerScramble(scramble);
button('animate-scramble').onclick = () => offerScramble(scramble, true);
button('reset').onclick = reset;
button('undo').onclick = () => { void navigateHistory('undo'); };
button('redo').onclick = () => { void navigateHistory('redo'); };
button('solve').onclick = () => { void calculate(); };
button('compare').onclick = () => { void calculate(true); };
button('try-other').onclick = () => {
  if (!comparison || target === 'physical' || !idle()) return;
  const other = comparison;
  choice = 'auto';
  notice();
  registerPlan(other);
};
button('start').onclick = startPending;
button('cancel-start').onclick = cancelPending;
button('preview-move').onclick = () => { void run?.preview(); };
button('confirm-move').onclick = next;
button('toggle-play').onclick = togglePlay;
button('next-move').onclick = next;
button('previous-move').onclick = previous;
button('auto-replay').onclick = () => { void run?.replay(); };
button('stop').onclick = stop;
button('dismiss-finish').onclick = () => {
  clearRun();
  if (target === 'screen') mobileView = 'play';
  paint();
};
button('run-switch').onclick = switchExecution;
button('style-step').onclick = () => { playSoftTick(prefs.sound); choice = 'step'; paint(); };
button('style-auto').onclick = () => { playSoftTick(prefs.sound); choice = 'auto'; paint(); };
button('mismatch').onclick = openCheck;
button('stage-check').onclick = openCheck;
button('finish-check').onclick = openCheck;
button('scramble-check').onclick = openCheck;
button('finish-back').onclick = previous;
button('scramble-back').onclick = previous;
button('check-before').onclick = () => { checkAfter = false; paintCheck(); };
button('check-after').onclick = () => { checkAfter = true; paintCheck(); };
button('check-back').onclick = () => { closeDialog('check-dialog'); previous(); };
button('confirm-back').onclick = () => { closeDialog('back-dialog'); void run?.back(); };
el('reduced').addEventListener('change', paint);

button('see-move').onclick = () => { if (run?.current) viewer.camera.lookAt(run.current.move.face); };
button('see-stage').onclick = () => {
  const step = run?.current;
  if (step) viewer.camera.lookAt(step.part.target ?? step.stage.target);
};
button('orbit-left').onclick = () => { playSoftTick(prefs.sound); viewer.camera.orbit(35, 0); };
button('orbit-right').onclick = () => { playSoftTick(prefs.sound); viewer.camera.orbit(-35, 0); };
button('orbit-up').onclick = () => { playSoftTick(prefs.sound); viewer.camera.orbit(0, -35); };
button('orbit-down').onclick = () => { playSoftTick(prefs.sound); viewer.camera.orbit(0, 35); };
button('zoom-in').onclick = () => { playSoftTick(prefs.sound); viewer.camera.stepZoom(0.1); };
button('zoom-out').onclick = () => { playSoftTick(prefs.sound); viewer.camera.stepZoom(-0.1); };
button('orbit-home').onclick = () => { playSoftTick(prefs.sound); viewer.camera.home(); };
button('settings').addEventListener('click', () => run?.pause());
button('help').onclick = () => { run?.pause(); showDialog('help-dialog'); };
button('notation-help').onclick = () => { showDialog('help-dialog'); el('help-notation').scrollIntoView({ block: 'nearest' }); };

viewer.show(history().state);
paint();
