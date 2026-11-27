import { FACE_INFO, FACES, type Face, type Move, type Turns } from '../core/types';
import { moveInstruction, moveLabel, sameMove } from '../core/notation';
import { el } from './dom';

export type MoveKeysController = {
  (enabled: boolean, active?: Move): void;
  flash: (move: Move) => void;
};

export function mountMoveKeys(
  onMove: (move: Move) => void,
  options?: { onHover?: (face?: Face) => void; onFocusFace?: (face: Face) => void },
): MoveKeysController {
  const controls: Array<{ node: HTMLButtonElement; move: Move }> = [];
  const timers = new WeakMap<HTMLButtonElement, ReturnType<typeof setTimeout>>();
  const grid = el('move-keys');
  const faceOrder: readonly Face[] = ['F', 'R', 'U', 'L', 'D', 'B'];

  for (const face of faceOrder) {
    const group = document.createElement('div');
    group.className = 'move-face-group';
    group.dataset.face = face;
    group.dataset.color = face;
    group.addEventListener('pointerenter', () => options?.onHover?.(face));
    group.addEventListener('pointerleave', () => options?.onHover?.(undefined));

    const head = document.createElement('button');
    head.type = 'button';
    head.className = 'move-face-head';
    head.title = `Lihat sisi ${FACE_INFO[face].label} (${FACE_INFO[face].color})`;
    const dot = document.createElement('i');
    dot.className = 'color-dot';
    dot.dataset.color = face;
    const label = document.createElement('span');
    label.textContent = `${face} · ${FACE_INFO[face].label}`;
    head.append(dot, label);
    head.addEventListener('click', () => options?.onFocusFace?.(face));

    const row = document.createElement('div');
    row.className = 'move-face-buttons';
    for (const turns of [1, 3, 2] as const satisfies readonly Turns[]) {
      const move = { face, turns };
      const node = document.createElement('button');
      node.type = 'button';
      node.className = 'move-key';
      node.dataset.color = face;
      node.textContent = moveLabel(move);
      node.title = moveInstruction(move).title;
      node.setAttribute('aria-label', `${moveLabel(move)} · ${node.title}`);
      node.addEventListener('click', () => onMove(move));
      controls.push({ node, move });
      row.append(node);
    }

    group.append(head, row);
    grid.append(group);
  }

  const paint = ((enabled: boolean, active?: Move) => {
    controls.forEach(({ node, move }) => {
      node.disabled = !enabled;
      node.dataset.active = String(Boolean(active && sameMove(move, active)));
    });
  }) as MoveKeysController;

  paint.flash = (targetMove: Move) => {
    const hit = controls.find(({ move }) => sameMove(move, targetMove));
    if (!hit) return;
    const { node } = hit;
    clearTimeout(timers.get(node));
    node.dataset.pressed = 'true';
    timers.set(node, setTimeout(() => {
      node.dataset.pressed = 'false';
    }, 185));
  };

  return paint;
}
