import { FACES, type Face, type Move } from '../core/types';

type KeyboardActions = {
  turn: (move: Move) => void;
  play: () => boolean;
  next: () => boolean;
  previous: () => boolean;
};

export function bindKeyboard(actions: KeyboardActions) {
  document.addEventListener('keydown', event => {
    const element = event.target as HTMLElement | null;
    if (event.defaultPrevented || event.repeat || event.ctrlKey || event.altKey || event.metaKey
        || document.querySelector('dialog[open]')
        || element?.closest('input, select, textarea, [contenteditable]')) return;
    const face = event.key.toUpperCase() as Face;
    if (FACES.includes(face)) {
      actions.turn({ face, turns: event.shiftKey ? 3 : 1 });
      event.preventDefault();
      return;
    }
    if (element?.closest('button, summary, a') && (event.key === ' ' || event.key === 'Enter')) return;
    const command = event.key === ' ' ? actions.play
      : event.key === 'ArrowLeft' ? actions.previous
      : ['Enter', 'ArrowRight'].includes(event.key) ? actions.next : undefined;
    if (command?.()) event.preventDefault();
  });
}
