import { signedQuarterTurns } from '../core/cube-moves';
import { FACE_INFO, type Move, type Vec3 } from '../core/types';

export type CubeletMotion = { position: Vec3; pivot: HTMLElement };

export async function animateTurn(cubelets: readonly CubeletMotion[], move: Move, duration: number) {
  if (duration <= 0 || typeof cubelets[0]?.pivot.animate !== 'function') return;
  const { axis, sign } = FACE_INFO[move.face];
  const transform = `rotate${'XYZ'[axis]}(${signedQuarterTurns(move) * 90}deg)`;
  const animations = cubelets.filter(cubelet => cubelet.position[axis] === sign).map(({ pivot }) =>
    pivot.animate([{ transform: 'none' }, { transform }], {
      duration, easing: 'cubic-bezier(.32,.05,.2,1)', fill: 'forwards',
    }),
  );
  await Promise.allSettled(animations.map(animation => animation.finished));
  animations.forEach(animation => animation.cancel());
}
