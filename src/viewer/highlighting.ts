import { FACE_INFO, type Face, type Move } from '../core/types';
import { icon, type IconName } from '../ui/icons';

export type ViewerTarget = { move: Move; pieces?: readonly string[] };

export const moveArrow = (move: Move): IconName =>
  move.turns === 2 ? 'half' : move.turns === 3 ? 'ccw' : 'cw';

function inSlice(posRaw: string | undefined, sliceFace?: Face): boolean {
  if (!posRaw || !sliceFace) return false;
  const coords = posRaw.split(',').map(Number);
  const { axis, sign } = FACE_INFO[sliceFace];
  return coords[axis] === sign;
}

export function highlightSticker(
  node: HTMLElement,
  target?: ViewerTarget,
  hoverFace?: Face,
  sliceFace?: Face,
) {
  const isTurnFace = node.dataset.side === target?.move.face;
  const isTurnSlice = Boolean(target && inSlice(node.dataset.pos, target.move.face));
  const isHoverFace = !target && Boolean(hoverFace && (node.dataset.side === hoverFace || inSlice(node.dataset.pos, hoverFace)));
  const isSlicePreview = !target && Boolean(sliceFace && inSlice(node.dataset.pos, sliceFace));
  const isSubject = target?.pieces?.includes(node.dataset.piece ?? '');
  node.dataset.turnTarget = String(isTurnFace);
  node.dataset.turnSlice = String(isTurnSlice && !isTurnFace);
  node.dataset.hoverTarget = String(isHoverFace || isSlicePreview);
  node.dataset.pieceTarget = String(Boolean(isSubject));

  if (!node.classList.contains('center')) return;
  const side = node.dataset.side!;
  if (!isTurnFace || !target) {
    if (node.textContent !== side || node.childElementCount) node.textContent = side;
    return;
  }
  const kind = moveArrow(target.move);
  const turnText = target.move.turns === 2 ? '180°' : target.move.turns === 3 ? '↺ 90°' : '↻ 90°';
  const currentCue = node.querySelector<HTMLElement>('[data-arrow]');
  if (currentCue?.dataset.arrow === `${kind}:${turnText}`) return;
  const cue = document.createElement('span');
  cue.className = 'center-arrow';
  cue.dataset.arrow = `${kind}:${turnText}`;
  cue.innerHTML = icon(kind);
  const label = document.createElement('span');
  label.textContent = turnText;
  cue.append(label);
  node.replaceChildren(cue);
}
