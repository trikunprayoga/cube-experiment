import { rotateVector, signedQuarterTurns } from '../core/cube-moves';
import { faceAxes, sameVector } from '../core/cube-state';
import { FACE_INFO, FACES, type Face, type Move, type Vec3 } from '../core/types';
import type { CubeCamera } from '../viewer/camera';

export type DragMode = 'layer' | 'orbit';

const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const neg = (v: Vec3): Vec3 => [-v[0], -v[1], -v[2]];
const faceByNormal = (normal: Vec3): Face | undefined =>
  FACES.find(face => sameVector(FACE_INFO[face].normal, normal));

function resolveSwipeMove(side: Face, pos: Vec3, dx: number, dy: number, camera: CubeCamera): Move | undefined {
  const { normal, up, right, down } = faceAxes(side);
  const [rx, ry] = camera.project(right);
  const [ux, uy] = camera.project(down);
  const rLen = Math.hypot(rx, ry) || 1;
  const dLen = Math.hypot(ux, uy) || 1;
  const alongRight = (dx * rx + dy * ry) / rLen;
  const alongDown = (dx * ux + dy * uy) / dLen;

  let sliceNormal: Vec3 | undefined;
  let desiredDir: Vec3 | undefined;

  if (Math.abs(alongRight) >= Math.abs(alongDown)) {
    const row = dot(pos, down);
    if (row === -1) sliceNormal = up;
    else if (row === 1) sliceNormal = down;
    desiredDir = alongRight >= 0 ? right : neg(right);
  } else {
    const col = dot(pos, right);
    if (col === 1) sliceNormal = right;
    else if (col === -1) sliceNormal = neg(right);
    desiredDir = alongDown >= 0 ? down : neg(down);
  }

  if (!sliceNormal || !desiredDir) return undefined;
  const sliceFace = faceByNormal(sliceNormal);
  if (!sliceFace) return undefined;

  const cw: Move = { face: sliceFace, turns: 1 };
  const turnedNormal = rotateVector(normal, FACE_INFO[sliceFace].axis, signedQuarterTurns(cw));
  return dot(turnedNormal, desiredDir) > 0 ? cw : { face: sliceFace, turns: 3 };
}

function parsePos(raw?: string): Vec3 | undefined {
  if (!raw) return undefined;
  const nums = raw.split(',').map(Number);
  return nums.length === 3 && nums.every(Number.isFinite) ? (nums as unknown as Vec3) : undefined;
}

export function bindPointer(
  viewport: HTMLElement,
  camera: CubeCamera,
  turn: (move: Move) => void,
  getDragMode: () => DragMode = () => 'layer',
  onSlicePreview?: (face?: Face) => void,
) {
  const touches = new Map<number, { x: number; y: number }>();
  let pinch: { startDist: number; startZoom: number } | undefined;

  let drag: {
    id: number;
    x: number;
    y: number;
    yaw: number;
    pitch: number;
    side?: Face;
    pos?: Vec3;
    shift: boolean;
    moved: boolean;
    swiped: boolean;
    orbitOnly: boolean;
  } | undefined;

  const touchDistance = (): number => {
    const pts = Array.from(touches.values());
    if (pts.length < 2) return 0;
    return Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
  };

  viewport.addEventListener('wheel', event => {
    if (!event.ctrlKey && !event.metaKey) return;
    event.preventDefault();
    camera.stepZoom(event.deltaY < 0 ? 0.06 : -0.06);
  }, { passive: false });

  viewport.addEventListener('contextmenu', event => {
    const sticker = (event.target as HTMLElement).closest<HTMLElement>('[data-side]');
    if (!sticker || viewport.dataset.manual !== 'true') return;
    event.preventDefault();
    turn({ face: sticker.dataset.side as Face, turns: 3 });
  });

  viewport.addEventListener('pointerdown', event => {
    const target = event.target as HTMLElement;
    if (target.closest('button')) return;

    if (event.pointerType === 'touch') {
      touches.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (touches.size === 2) {
        onSlicePreview?.(undefined);
        drag = undefined;
        viewport.dataset.dragging = 'false';
        const dist = touchDistance();
        if (dist > 12) pinch = { startDist: dist, startZoom: camera.zoom };
        viewport.setPointerCapture(event.pointerId);
        return;
      }
      if (touches.size > 2) return;
    }

    if (!event.isPrimary) return;
    if (event.button !== 0 && event.button !== 1) return;
    const sticker = target.closest<HTMLElement>('[data-side]');
    const side = sticker?.dataset.side as Face | undefined;
    const pos = parsePos(sticker?.dataset.pos);
    const isCenter = pos ? Math.abs(pos[0]) + Math.abs(pos[1]) + Math.abs(pos[2]) <= 1 : true;
    const manual = viewport.dataset.manual === 'true';
    const orbitOnly = event.button === 1 || !manual || getDragMode() === 'orbit' || !side || !pos || isCenter;

    drag = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      ...camera.angles,
      side,
      pos,
      shift: event.shiftKey,
      moved: false,
      swiped: false,
      orbitOnly,
    };
    viewport.setPointerCapture(event.pointerId);
  });

  viewport.addEventListener('pointermove', event => {
    if (touches.has(event.pointerId)) {
      touches.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (touches.size >= 2 && pinch) {
        const dist = touchDistance();
        if (dist > 12) {
          camera.setZoom(pinch.startZoom * (dist / pinch.startDist));
        }
        return;
      }
    }

    if (drag?.id !== event.pointerId || drag.swiped) return;
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    const dist = Math.hypot(dx, dy);
    if (dist <= 5) return;

    if (!drag.orbitOnly && drag.side && drag.pos) {
      const candidate = resolveSwipeMove(drag.side, drag.pos, dx, dy, camera);
      if (dist < 15) {
        onSlicePreview?.(candidate?.face);
        return;
      }
      onSlicePreview?.(undefined);
      if (candidate) {
        drag.moved = true;
        drag.swiped = true;
        viewport.dataset.dragging = 'false';
        turn(candidate);
        return;
      }
      drag.orbitOnly = true;
    }

    onSlicePreview?.(undefined);
    drag.moved = true;
    viewport.dataset.dragging = 'true';
    camera.set(drag.yaw + dx * .55, drag.pitch - dy * .55);
  });

  const clear = (event: PointerEvent) => {
    touches.delete(event.pointerId);
    if (touches.size < 2) pinch = undefined;
    if (drag?.id !== event.pointerId) return;
    onSlicePreview?.(undefined);
    drag = undefined;
    viewport.dataset.dragging = 'false';
  };

  viewport.addEventListener('pointerup', event => {
    const wasPinching = Boolean(pinch) || touches.size >= 2;
    const currentDrag = drag?.id === event.pointerId ? drag : undefined;
    clear(event);
    if (!wasPinching && currentDrag) {
      const { side, moved, swiped, shift, x, y } = currentDrag;
      if (side && !moved && !swiped && Math.hypot(event.clientX - x, event.clientY - y) <= 7) {
        turn({ face: side, turns: shift || event.shiftKey ? 3 : 1 });
      }
    }
  });
  viewport.addEventListener('pointercancel', clear);
  viewport.addEventListener('lostpointercapture', clear);
}
