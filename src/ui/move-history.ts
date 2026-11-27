import { moveLabel } from '../core/notation';
import type { Move } from '../core/types';

export function sequenceTokens(moves: readonly Move[], active = -1, finished = 0): HTMLElement {
  const row = document.createElement('div');
  row.className = 'sequence';
  moves.forEach((move, i) => {
    const code = document.createElement('kbd');
    code.className = 'move-token';
    code.textContent = moveLabel(move);
    if (i === active) {
      code.dataset.mark = 'now';
      code.setAttribute('aria-current', 'step');
    } else if (i < finished) code.dataset.mark = 'done';
    row.append(code);
  });
  return row;
}

export function paintHistory(container: HTMLElement, history: readonly Move[], scramble: readonly Move[]) {
  container.replaceChildren();
  const add = (title: string, moves: readonly Move[]) => {
    const caption = document.createElement('p');
    caption.className = 'small-help';
    caption.textContent = title;
    container.append(caption, sequenceTokens(moves));
  };
  if (scramble.length) add('Acakan yang tersimpan', scramble);
  if (history.length) add('Gerakan terakhir', history.slice(-48));
  if (!history.length && !scramble.length) {
    const text = document.createElement('p');
    text.className = 'small-help';
    text.textContent = 'Belum ada gerakan.';
    container.append(text);
  }
}
