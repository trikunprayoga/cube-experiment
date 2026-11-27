import { readPreferences, savePreferences, type Speed } from '../storage/preferences';
import { button, el, showDialog } from './dom';

export function mountSettings(onChange?: () => void) {
  const prefs = readPreferences();
  const speed = el<HTMLSelectElement>('speed');
  const reduce = el<HTMLInputElement>('reduced');
  const soundInput = document.getElementById('sound-enabled') as HTMLInputElement | null;
  const darkInput = document.getElementById('dark-theme') as HTMLInputElement | null;

  speed.value = prefs.speed;
  reduce.checked = prefs.reduced;
  if (soundInput) soundInput.checked = prefs.sound;
  if (darkInput) darkInput.checked = prefs.theme === 'dark';

  speed.addEventListener('change', () => {
    prefs.speed = speed.value as Speed;
    savePreferences(prefs);
    onChange?.();
  });
  reduce.addEventListener('change', () => {
    prefs.reduced = reduce.checked;
    savePreferences(prefs);
    onChange?.();
  });
  soundInput?.addEventListener('change', () => {
    prefs.sound = soundInput.checked;
    savePreferences(prefs);
    onChange?.();
  });
  darkInput?.addEventListener('change', () => {
    prefs.theme = darkInput.checked ? 'dark' : 'light';
    savePreferences(prefs);
    onChange?.();
  });
  button('settings').addEventListener('click', () => showDialog('settings-dialog'));
  return prefs;
}
