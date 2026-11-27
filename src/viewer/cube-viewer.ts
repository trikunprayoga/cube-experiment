import { FACE_INFO, FACES, type CubeState, type Face, type Move, type Vec3 } from '../core/types';
import { stickersOf } from '../core/cube-state';
import { CubeCamera } from './camera';
import { animateTurn, type CubeletMotion } from './animation';
import { highlightSticker, type ViewerTarget } from './highlighting';

const faceRotation = {
  R: 'rotateY(90deg)', L: 'rotateY(-90deg)',
  U: 'rotateX(90deg)', D: 'rotateX(-90deg)',
  F: 'rotateY(0deg)', B: 'rotateY(180deg)',
} satisfies Record<Face, string>;

type Cubelet = CubeletMotion & { stickers: Partial<Record<Face, HTMLElement>> };

export class CubeViewer {
  private readonly cubelets: Cubelet[] = [];
  private readonly byPosition = new Map<string, Cubelet>();
  private readonly stickers: HTMLElement[] = [];
  readonly camera: CubeCamera;
  private target?: ViewerTarget;
  private hoverFace?: Face;
  private sliceFace?: Face;
  private celebrateTimer?: ReturnType<typeof setTimeout>;

  constructor(private readonly scene: HTMLElement) {
    this.camera = new CubeCamera(scene);
    for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) for (const z of [-1, 0, 1]) {
      if (x === 0 && y === 0 && z === 0) continue;
      const cubelet = this.createCubelet([x, y, z]);
      this.cubelets.push(cubelet);
      this.byPosition.set(String(cubelet.position), cubelet);
      scene.append(cubelet.pivot);
    }
  }

  private createCubelet(position: Vec3): Cubelet {
    const pivot = document.createElement('div');
    pivot.className = 'cubelet';
    const box = document.createElement('div');
    box.className = 'cubelet-box';
    const [x, y, z] = position.map(n => `calc(var(--unit) * ${n})`);
    box.style.transform = `translate3d(${x}, ${y}, ${z})`;
    pivot.append(box);
    const waveOrder = position[0] + position[1] + position[2] + 3;
    const stickers: Cubelet['stickers'] = {};
    for (const face of FACES) {
      const wrapper = document.createElement('div');
      wrapper.className = 'cube-face';
      wrapper.dataset.face = face;
      wrapper.style.transform = `${faceRotation[face]} translateZ(calc(var(--unit) * .5))`;
      const body = document.createElement('div');
      body.className = 'cube-body';
      body.dataset.face = face;
      const { axis, sign } = FACE_INFO[face];
      if (position[axis] === sign) {
        const sticker = document.createElement('span');
        const center = position.filter(value => value !== 0).length === 1;
        sticker.className = center ? 'cube-sticker center' : 'cube-sticker';
        sticker.dataset.side = face;
        sticker.dataset.pos = position.join(',');
        sticker.style.setProperty('--wave', `${waveOrder * 42}ms`);
        stickers[face] = sticker;
        this.stickers.push(sticker);
        body.append(sticker);
      }
      wrapper.append(body);
      box.append(wrapper);
    }
    return { position, pivot, stickers };
  }

  show(state: CubeState) {
    for (const sticker of stickersOf(state)) {
      const node = this.byPosition.get(String(sticker.position))?.stickers[sticker.side];
      if (!node) continue;
      node.dataset.piece = sticker.piece;
      node.dataset.color = sticker.color;
      highlightSticker(node, this.target, this.hoverFace, this.sliceFace);
    }
  }

  highlight(target?: ViewerTarget) {
    this.target = target;
    this.stickers.forEach(node => highlightSticker(node, target, this.hoverFace, this.sliceFace));
  }

  previewFace(face?: Face) {
    if (this.hoverFace === face) return;
    this.hoverFace = face;
    this.stickers.forEach(node => highlightSticker(node, this.target, this.hoverFace, this.sliceFace));
  }

  previewSlice(face?: Face) {
    if (this.sliceFace === face) return;
    this.sliceFace = face;
    this.stickers.forEach(node => highlightSticker(node, this.target, this.hoverFace, this.sliceFace));
  }

  celebrate(reduced = false) {
    const stage = this.scene.parentElement;
    if (!stage) return;
    clearTimeout(this.celebrateTimer);
    stage.dataset.celebrate = 'false';
    void stage.offsetWidth;
    stage.dataset.celebrate = 'true';

    if (!reduced) {
      const burst = document.createElement('div');
      burst.className = 'confetti-burst';
      burst.setAttribute('aria-hidden', 'true');
      const colors = ['#f08c44', '#d9434c', '#f6d555', '#3eb489', '#4f8fe6', '#f9f5ee'];
      for (let i = 0; i < 22; i++) {
        const piece = document.createElement('i');
        const angle = (Math.PI * 2 * i) / 22 + (Math.random() - 0.5) * 0.28;
        const dist = 85 + Math.random() * 95;
        piece.style.setProperty('--tx', `${Math.cos(angle) * dist}px`);
        piece.style.setProperty('--ty', `${Math.sin(angle) * dist - 24}px`);
        piece.style.setProperty('--rot', `${Math.round(Math.random() * 520 - 260)}deg`);
        piece.style.setProperty('--clr', colors[i % colors.length]);
        piece.style.animationDelay = `${(i % 5) * 24}ms`;
        burst.append(piece);
      }
      stage.append(burst);
      setTimeout(() => burst.remove(), 1250);
    }

    this.celebrateTimer = setTimeout(() => {
      stage.dataset.celebrate = 'false';
    }, 1150);
  }

  async turn(move: Move, duration: number) {
    await animateTurn(this.cubelets, move, duration);
  }
}
