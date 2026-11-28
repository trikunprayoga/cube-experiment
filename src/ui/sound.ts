import type { Face, Move } from '../core/types';

let ctx: AudioContext | undefined;
let masterBus: AudioNode | undefined;
let cachedNoise: AudioBuffer | undefined;
let primed = false;
let unlockBound = false;

function getContext(): AudioContext | undefined {
  if (typeof window === 'undefined') return undefined;
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return undefined;
  try {
    if (!ctx || ctx.state === 'closed') {
      ctx = new Ctor();
      masterBus = undefined;
      cachedNoise = undefined;
      primed = false;
    }
    return ctx;
  } catch {
    return undefined;
  }
}

function getOutput(ac: AudioContext): AudioNode {
  if (masterBus) return masterBus;
  try {
    const compressor = ac.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-12, ac.currentTime);
    compressor.knee.setValueAtTime(14, ac.currentTime);
    compressor.ratio.setValueAtTime(4, ac.currentTime);
    compressor.attack.setValueAtTime(0.002, ac.currentTime);
    compressor.release.setValueAtTime(0.09, ac.currentTime);

    const masterGain = ac.createGain();
    masterGain.gain.setValueAtTime(0.92, ac.currentTime);

    compressor.connect(masterGain);
    masterGain.connect(ac.destination);
    masterBus = compressor;
    return masterBus;
  } catch {
    masterBus = ac.destination;
    return masterBus;
  }
}

function getNoiseBuffer(ac: AudioContext): AudioBuffer {
  if (cachedNoise && cachedNoise.sampleRate === ac.sampleRate) return cachedNoise;
  const length = Math.max(1, Math.floor(ac.sampleRate * 0.14));
  const buffer = ac.createBuffer(1, length, ac.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    // Slight warmth so plastic clicks feel natural rather than harsh hiss
    last = (last + 0.68 * white) / 1.68;
    data[i] = last * 1.35;
  }
  cachedNoise = buffer;
  return buffer;
}

function unlockAudioNow() {
  const ac = getContext();
  if (!ac) return;
  if (ac.state !== 'running') {
    void ac.resume().catch(() => {});
  }
  if (!primed) {
    try {
      const silent = ac.createBuffer(1, 1, 22050);
      const src = ac.createBufferSource();
      src.buffer = silent;
      src.connect(ac.destination);
      src.start(0);
      primed = true;
    } catch {
      // Ignore if context is still locked; next user gesture will retry
    }
  }
}

/**
 * Unlocks Web Audio on the very first touch/pointer/keyboard gesture so mobile
 * swipe turns (fired during pointermove) always produce crisp audio immediately.
 */
export function initSoundSystem() {
  if (unlockBound || typeof window === 'undefined') return;
  unlockBound = true;
  const events = ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'click', 'keydown'] as const;
  for (const type of events) {
    window.addEventListener(type, unlockAudioNow, { capture: true, passive: true });
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && ctx && ctx.state !== 'running') {
      void ctx.resume().catch(() => {});
    }
  });
}

function withRunningAudio(task: (ac: AudioContext, dest: AudioNode) => void) {
  const ac = getContext();
  if (!ac) return;
  if (ac.state === 'running') {
    task(ac, getOutput(ac));
    return;
  }
  void ac.resume().then(() => {
    if (ac.state === 'running') task(ac, getOutput(ac));
  }).catch(() => {});
}

const FACE_PITCH: Record<Face, number> = {
  U: 1.12,
  R: 1.05,
  F: 1.0,
  L: 0.96,
  B: 0.92,
  D: 0.88,
};

function schedulePlasticSnap(
  ac: AudioContext,
  dest: AudioNode,
  when: number,
  ratio: number,
  gainPeak: number,
  freqCenter: number,
  bodyFreq: number,
) {
  const noise = ac.createBufferSource();
  noise.buffer = getNoiseBuffer(ac);

  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(freqCenter * ratio, when);
  filter.Q.setValueAtTime(1.75, when);

  const noiseGain = ac.createGain();
  noiseGain.gain.setValueAtTime(0.0001, when);
  noiseGain.gain.linearRampToValueAtTime(gainPeak, when + 0.0025);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, when + 0.036);

  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(dest);
  noise.start(when, 0, 0.042);

  // Hollow ABS cubie body resonance
  const body = ac.createOscillator();
  const bodyGain = ac.createGain();
  body.type = 'triangle';
  body.frequency.setValueAtTime(bodyFreq * ratio, when);
  body.frequency.exponentialRampToValueAtTime(96 * ratio, when + 0.042);
  bodyGain.gain.setValueAtTime(gainPeak * 0.72, when);
  bodyGain.gain.exponentialRampToValueAtTime(0.001, when + 0.045);

  body.connect(bodyGain);
  bodyGain.connect(dest);
  body.start(when);
  body.stop(when + 0.048);

  // Crisp magnetic corner-cut knock
  const knock = ac.createOscillator();
  const knockGain = ac.createGain();
  knock.type = 'sine';
  knock.frequency.setValueAtTime(640 * ratio, when);
  knock.frequency.exponentialRampToValueAtTime(185 * ratio, when + 0.02);
  knockGain.gain.setValueAtTime(gainPeak * 0.44, when);
  knockGain.gain.exponentialRampToValueAtTime(0.001, when + 0.022);

  knock.connect(knockGain);
  knockGain.connect(dest);
  knock.start(when);
  knock.stop(when + 0.025);
}

function schedulePlasticGlide(
  ac: AudioContext,
  dest: AudioNode,
  when: number,
  durationSec: number,
  ratio: number,
  gainPeak: number,
) {
  const glide = ac.createBufferSource();
  glide.buffer = getNoiseBuffer(ac);

  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(920 * ratio, when);
  filter.frequency.linearRampToValueAtTime(1280 * ratio, when + durationSec);
  filter.Q.setValueAtTime(1.15, when);

  const gain = ac.createGain();
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.linearRampToValueAtTime(gainPeak, when + Math.min(0.016, durationSec * 0.3));
  gain.gain.exponentialRampToValueAtTime(0.001, when + durationSec);

  glide.connect(filter);
  filter.connect(gain);
  gain.connect(dest);
  glide.start(when, 0.01, Math.min(0.12, durationSec + 0.01));
}

/**
 * Synthesizes an authentic, tactile magnetic speedcube turn sound using Web Audio API.
 * Completely self-contained offline with zero external audio files.
 */
export function playTurnSound(enabled: boolean, move?: Move, durationMs?: number) {
  if (!enabled) return;
  withRunningAudio((ac, dest) => {
    const now = ac.currentTime + 0.002;
    const ratio = move ? FACE_PITCH[move.face] : 1;
    const doubleTurn = move?.turns === 2;
    const durSec = durationMs !== undefined && durationMs > 0 ? durationMs / 1000 : 0.14;

    // 1. Initial layer breakaway click
    schedulePlasticSnap(ac, dest, now, ratio, 0.46, 1720, 315);

    // 2. Subtle mid-turn plastic slide
    if (durSec >= 0.08) {
      schedulePlasticGlide(ac, dest, now + 0.01, Math.min(0.095, durSec * 0.55), ratio, 0.16);
    }

    // 3. Magnetic alignment snap as the layer locks into place
    if (doubleTurn) {
      const midSnap = Math.min(0.2, Math.max(0.048, durSec * 0.42));
      const endSnap = Math.min(0.34, Math.max(0.096, durSec * 0.76));
      schedulePlasticSnap(ac, dest, now + midSnap, ratio * 1.03, 0.34, 1940, 265);
      schedulePlasticSnap(ac, dest, now + endSnap, ratio * 1.06, 0.42, 2180, 245);
    } else {
      const lockSnap = Math.min(0.24, Math.max(0.044, durSec * 0.66));
      schedulePlasticSnap(ac, dest, now + lockSnap, ratio * 1.05, 0.36, 2120, 250);
    }
  });
}

export function playSoftTick(enabled: boolean) {
  if (!enabled) return;
  withRunningAudio((ac, dest) => {
    const now = ac.currentTime + 0.001;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(680, now);
    osc.frequency.exponentialRampToValueAtTime(290, now + 0.022);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + 0.028);
  });
}

export function playSolvedChime(enabled: boolean) {
  if (!enabled) return;
  withRunningAudio((ac, dest) => {
    const now = ac.currentTime + 0.02;
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.075;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.22, start + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.46);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(start);
      osc.stop(start + 0.48);
    });
  });
}
