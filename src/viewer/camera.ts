import type { Face, Vec3 } from '../core/types';

const HOME = { yaw: -33, pitch: -24 };
const TARGETS: Record<Face, { yaw: number; pitch: number }> = {
  F: { yaw: 0, pitch: 0 },
  R: { yaw: -90, pitch: 0 },
  B: { yaw: 180, pitch: 0 },
  L: { yaw: 90, pitch: 0 },
  U: { yaw: -18, pitch: -82 },
  D: { yaw: -18, pitch: 82 },
};

export type CameraPreset = 'home' | Face;

export class CubeCamera {
  private yaw = HOME.yaw;
  private pitch = HOME.pitch;
  private zoomLevel = 1;
  private onChange?: (preset?: CameraPreset) => void;
  private activePreset: CameraPreset | undefined = 'home';

  constructor(private readonly scene: HTMLElement) { this.paint(); }

  get angles() { return { yaw: this.yaw, pitch: this.pitch }; }
  get zoom() { return this.zoomLevel; }
  get preset() { return this.activePreset; }

  onUpdate(listener: (preset?: CameraPreset) => void) {
    this.onChange = listener;
  }

  set(yaw: number, pitch: number, preset?: CameraPreset) {
    this.yaw = yaw;
    this.pitch = Math.max(-90, Math.min(90, pitch));
    this.activePreset = preset;
    this.paint();
    this.onChange?.(preset);
  }

  setZoom(next: number) {
    this.zoomLevel = Math.max(0.78, Math.min(1.26, Number(next.toFixed(3))));
    this.paint();
  }

  stepZoom(delta: number) {
    this.setZoom(this.zoomLevel + delta);
  }

  orbit(yaw: number, pitch: number) { this.set(this.yaw + yaw, this.pitch + pitch); }
  home() {
    this.zoomLevel = 1;
    this.set(HOME.yaw, HOME.pitch, 'home');
  }

  lookAt(face: Face) {
    const { yaw, pitch } = TARGETS[face];
    this.set(yaw, pitch, face);
  }

  project([vx, vy, vz]: Vec3): [number, number] {
    const yRad = (this.yaw * Math.PI) / 180;
    const pRad = (this.pitch * Math.PI) / 180;
    const cy = Math.cos(yRad), sy = Math.sin(yRad);
    const cp = Math.cos(pRad), sp = Math.sin(pRad);
    const x1 = vx * cy + vz * sy;
    const z1 = -vx * sy + vz * cy;
    const y2 = vy * cp - z1 * sp;
    return [x1, y2];
  }

  private paint() {
    this.scene.style.transform = `scale3d(${this.zoomLevel}, ${this.zoomLevel}, ${this.zoomLevel}) rotateX(${this.pitch}deg) rotateY(${this.yaw}deg)`;
    const parent = this.scene.parentElement;
    if (parent) {
      const shadowShift = Math.sin((this.yaw * Math.PI) / 180) * 10;
      parent.style.setProperty('--shadow-shift', `${shadowShift.toFixed(1)}px`);
      parent.style.setProperty('--shadow-scale', this.zoomLevel.toFixed(2));
    }
  }
}
