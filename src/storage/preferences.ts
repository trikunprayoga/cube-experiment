export type Speed = 'slow' | 'normal' | 'fast';
export type Theme = 'light' | 'dark';
export type Preferences = {
  speed: Speed;
  reduced: boolean;
  sound: boolean;
  theme: Theme;
};

const speedOptions: readonly Speed[] = ['slow', 'normal', 'fast'];
const themeOptions: readonly Theme[] = ['light', 'dark'];
const durations: Record<Speed, number> = { slow: 740, normal: 380, fast: 185 };

export function readPreferences(): Preferences {
  const result: Preferences = {
    speed: 'normal',
    reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
    sound: true,
    theme: 'light',
  };
  try {
    const stored = JSON.parse(localStorage.getItem('rubik-lab.preferences') ?? '{}');
    if (speedOptions.includes(stored.speed)) result.speed = stored.speed;
    if (typeof stored.reduced === 'boolean') result.reduced = stored.reduced;
    if (typeof stored.sound === 'boolean') result.sound = stored.sound;
    if (themeOptions.includes(stored.theme)) result.theme = stored.theme;
  } catch {
    // Browsers can block storage on local files or in private sessions.
  }
  return result;
}

export function savePreferences(preferences: Preferences) {
  try {
    localStorage.setItem('rubik-lab.preferences', JSON.stringify(preferences));
  } catch {
    // The change still applies to the current session.
  }
}

export const turnDuration = ({ speed, reduced }: Pick<Preferences, 'speed' | 'reduced'>) =>
  reduced ? 0 : durations[speed];

export function stepDelay({ speed, reduced }: Pick<Preferences, 'speed' | 'reduced'>, newStage: boolean) {
  const base = speed === 'slow' ? 350 : speed === 'fast' ? 140 : 200;
  return base + (newStage ? 570 : 0) + (reduced ? 120 : 0);
}
