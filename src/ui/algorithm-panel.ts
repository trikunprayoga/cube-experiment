import { faceGrid } from '../core/cube-state';
import { FACE_INFO, type CubeState, type Face } from '../core/types';
import type { LessonPlan } from '../solver/stages';
import { sequenceTokens } from './move-history';

export function paintStagePills(root: HTMLElement, plan: LessonPlan, currentStageId?: string) {
  if (plan.kind === 'scramble') {
    root.hidden = true;
    root.replaceChildren();
    return;
  }
  root.hidden = false;
  let passedCurrent = false;
  const pills = plan.stages.map((stage, idx) => {
    const pill = document.createElement('span');
    pill.className = 'stage-pill';
    const moveCount = stage.parts.reduce((sum, part) => sum + part.moves.length, 0);
    const isCurrent = stage.id === currentStageId;
    if (isCurrent) passedCurrent = true;
    pill.dataset.state = isCurrent ? 'active' : !passedCurrent ? 'done' : moveCount === 0 ? 'skip' : 'todo';
    pill.textContent = `${idx + 1}. ${stage.title}`;
    return pill;
  });
  root.replaceChildren(...pills);
}

export function paintPlan(root: HTMLElement, plan: LessonPlan, cursor: number) {
  const sections = [];
  let offset = 0;
  for (const stage of plan.stages) {
    const section = document.createElement('section');
    section.className = 'list-group';
    const heading = document.createElement('h4');
    heading.textContent = stage.title;
    section.append(heading);
    if (!stage.parts.length) {
      const skip = document.createElement('p');
      skip.textContent = 'Sudah sesuai';
      section.append(skip);
    }
    for (const part of stage.parts) {
      const row = document.createElement('div');
      row.className = 'subgroup';
      const title = document.createElement('div');
      title.className = 'subgroup-title';
      title.textContent = part.title;
      row.append(title, sequenceTokens(part.moves, cursor - offset, cursor - offset));
      offset += part.moves.length;
      section.append(row);
    }
    sections.push(section);
  }
  root.replaceChildren(...sections);
}

const NET_ORDER: readonly Face[] = ['U', 'L', 'F', 'R', 'B', 'D'];
const COLOR_INITIAL: Record<Face, string> = { R: 'O', L: 'M', U: 'K', D: 'P', F: 'H', B: 'B' };

export function paintCubeNet(root: HTMLElement, state: CubeState, onSelectFace?: (face: Face) => void) {
  root.replaceChildren(...NET_ORDER.map(side => {
    const face = document.createElement(onSelectFace ? 'button' : 'div');
    if (face instanceof HTMLButtonElement) {
      face.type = 'button';
      face.title = `Lihat sisi ${FACE_INFO[side].label} di kubus 3D`;
      face.addEventListener('click', () => onSelectFace?.(side));
    }
    face.className = 'net-face';
    face.dataset.side = side;
    const title = document.createElement('p');
    title.className = 'net-title';
    title.textContent = `${side} · ${FACE_INFO[side].label}`;
    const grid = document.createElement('div');
    grid.className = 'net-stickers';
    const colors = faceGrid(state, side);
    grid.setAttribute('role', 'img');
    grid.setAttribute('aria-label', colors.map(color => FACE_INFO[color].color).join(', '));
    for (const color of colors) {
      const patch = document.createElement('span');
      patch.className = 'net-sticker';
      patch.dataset.color = color;
      patch.textContent = COLOR_INITIAL[color];
      grid.append(patch);
    }
    face.append(title, grid);
    return face;
  }));
}
