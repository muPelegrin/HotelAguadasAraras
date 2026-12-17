import { lookAngles, type Point } from './mascot-cursor-tracking';
import { STATIONS } from './mascot-scroll-states';
import { poseFor, type MascotState, type Pose, type Station, type StationId } from './mascot-states';

/** Aproximação exponencial independente da taxa de quadros (sem passar do alvo). */
export function damp(current: number, target: number, lambda: number, dt: number): number {
  return target + (current - target) * Math.exp(-lambda * dt);
}

/** Gerador pseudoaleatório com semente (mulberry32): mesmas piscadas a cada visita. */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const BLINK = { close: 0.06, hold: 0.045, open: 0.09 };
const RATE = { visible: 4.2, y: 3, scale: 3, yaw: 5, pitch: 5, tilt: 4 };

/**
 * Estado vivo da arara. As timelines de rolagem e o cursor só mudam o ALVO; `tick` aproxima a pose do alvo
 * a cada quadro. Nada aqui toca o DOM ou o React.
 */
export class MascotController {
  state: MascotState = 'hidden';
  station: Station = STATIONS[0];
  pose: Pose;
  target: Pose;
  private gaze = { yaw: 0, pitch: 0 };
  private blinks: number[] = [];
  private next: () => number;

  constructor(
    private viewport: { w: number; h: number },
    seed = 7,
  ) {
    this.target = poseFor('hidden', this.station, viewport);
    this.pose = { ...this.target };
    this.next = rng(seed);
  }

  setViewport(v: { w: number; h: number }) {
    this.viewport = v;
    this.retarget();
  }

  setStation(id: StationId | null) {
    if (id === null) return this.setState('retreat');
    this.station = STATIONS.find((s) => s.id === id) ?? this.station;
    this.retarget();
  }

  setState(s: MascotState) {
    this.state = s;
    this.retarget();
  }

  /** Olho da arara na tela, aproximado pela pose atual (para o olhar seguir o cursor). */
  eye(): Point {
    return { x: this.viewport.w - 140 * this.pose.scale, y: this.pose.y * this.viewport.h };
  }

  look(cursor: Point | null) {
    this.gaze = cursor && this.state !== 'hidden' && this.state !== 'retreat' ? lookAngles(cursor, this.eye()) : { yaw: 0, pitch: 0 };
  }

  tick(dt: number) {
    const t = this.target;
    const p = this.pose;
    p.visible = damp(p.visible, t.visible, RATE.visible, dt);
    p.y = damp(p.y, t.y, RATE.y, dt);
    p.scale = damp(p.scale, t.scale, RATE.scale, dt);
    p.yaw = damp(p.yaw, t.yaw + this.gaze.yaw, RATE.yaw, dt);
    p.pitch = damp(p.pitch, t.pitch + this.gaze.pitch, RATE.pitch, dt);
    p.tilt = damp(p.tilt, t.tilt, RATE.tilt, dt);
  }

  /** A pose alcançou o alvo (com o olhar): o laço de quadros pode dormir. */
  settled(eps = 0.002): boolean {
    const p = this.pose;
    const t = this.target;
    return (
      Math.abs(p.visible - t.visible) < eps &&
      Math.abs(p.y - t.y) < eps &&
      Math.abs(p.scale - t.scale) < eps &&
      Math.abs(p.yaw - (t.yaw + this.gaze.yaw)) < eps &&
      Math.abs(p.pitch - (t.pitch + this.gaze.pitch)) < eps &&
      Math.abs(p.tilt - t.tilt) < eps
    );
  }

  /** Início da próxima piscada depois de `t` (s), para acordar o laço só quando ela vier. */
  nextBlinkAfter(t: number): number {
    this.fillBlinks(t + 8);
    return this.blinks.find((b) => b > t)!;
  }

  /** Quanto a pálpebra está fechada no instante `t` (s): 0 aberta, 1 fechada. Intervalos de 2,5 a 6 s. */
  blinkAt(t: number): number {
    this.fillBlinks(t + 1);
    const start = this.blinks.findLast((b) => b <= t);
    if (start === undefined) return 0;
    const k = t - start;
    if (k < BLINK.close) return k / BLINK.close;
    if (k < BLINK.close + BLINK.hold) return 1;
    if (k < BLINK.close + BLINK.hold + BLINK.open) return 1 - (k - BLINK.close - BLINK.hold) / BLINK.open;
    return 0;
  }

  private fillBlinks(until: number) {
    while ((this.blinks.at(-1) ?? 0) < until) this.blinks.push((this.blinks.at(-1) ?? 0.8) + 2.5 + this.next() * 3.5);
  }

  private retarget() {
    this.target = poseFor(this.state, this.station, this.viewport);
  }
}
