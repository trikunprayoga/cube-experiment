import type { Face, Move } from '../core/types';

let ctx: AudioContext | undefined;

function audio(): AudioContext | undefined {
  if (typeof window === 'undefined') return undefined;
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return undefined;
  try {
    ctx ??= new Ctor();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return undefined;
  }
}

const FACE_PITCH: Record<Face, number> = {
  U: 1.12,
  R: 1.05,
  F: 1.0,
  L: 0.96,
  B: 0.92,
  D: 0.88,
};

/**
 * Synthesizes a subtle, crisp plastic speedcube layer snap sound using Web Audio API.
 * Completely self-contained offline with zero external audio files.
 */
export function playTurnSound(enabled: boolean, move?: Move) {
  if (!enabled) return;
  const ac = audio();
  if (!ac) return;

  const now = ac.currentTime;
  const ratio = move ? FACE_PITCH[move.face] : 1;
  const doubleTurn = move?.turns === 2;

  const triggerClick = (offset: number, gainPeak: number, freqBase: number) => {
    // Short filtered noise burst for tactile plastic friction
    const length = Math.floor(ac.sampleRate * 0.026);
    const buffer = ac.createBuffer(1, length, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      const decay = Math.pow(1 - i / length, 2.6);
      data[i] = (Math.random() * 2 - 1) * decay;
    }

    const noise = ac.createBufferSource();
    noise.buffer = buffer;

    const filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freqBase * ratio, now + offset);
    filter.Q.setValueAtTime(2.4, now + offset);

    const noiseGain = ac.createGain();
    noiseGain.gain.setValueAtTime(gainPeak, now + offset);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.026);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ac.destination);
    noise.start(now + offset);

    // Subtle resonant body knock
    const osc = ac.createOscillator();
    const oscGain = ac.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(255 * ratio, now + offset);
    osc.frequency.exponentialRampToValueAtTime(92 * ratio, now + offset + 0.032);
    oscGain.gain.setValueAtTime(gainPeak * 0.55, now + offset);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.034);

    osc.connect(oscGain);
    oscGain.connect(ac.destination);
    osc.start(now + offset);
    osc.stop(now + offset + 0.036);
  };

  triggerClick(0, 0.14, 1450);
  if (doubleTurn) {
    triggerClick(0.065, 0.11, 1620);
  }
}

export function playSoftTick(enabled: boolean) {
  if (!enabled) return;
  const ac = audio();
  if (!ac) return;
  const now = ac.currentTime;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(560, now);
  osc.frequency.exponentialRampToValueAtTime(280, now + 0.018);
  gain.gain.setValueAtTime(0.045, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.02);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(now);
  osc.stop(now + 0.022);
}

export function playSolvedChime(enabled: boolean) {
  if (!enabled) return;
  const ac = audio();
  if (!ac) return;
  const now = ac.currentTime;
  const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
  notes.forEach((freq, idx) => {
    const start = now + idx * 0.075;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.09, start + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.42);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(start);
    osc.stop(start + 0.44);
  });
}
