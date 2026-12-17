import type { Pose } from './mascot-states';

/** Proporções do desenho (viewBox 1048 × 1048): posição do olho e pivô do pescoço. */
export const ART = { size: 1048, eye: { x: 331 / 1048, y: 306 / 1048 }, origin: '62% 86%' } as const;

export type MascotParts = { svg: SVGSVGElement; wing: SVGGElement; pupil: SVGGElement; lid: SVGGElement; wingPivot: { x: number; y: number } };

/** Busca o SVG da arara (arquivo próprio, estático) e o insere inline, para animar as partes. */
export async function loadMascotSvg(host: HTMLElement, url = '/mascot/arara.svg'): Promise<MascotParts> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`arara: ${res.status}`);
  host.innerHTML = await res.text();
  const svg = host.querySelector('svg') as SVGSVGElement;
  svg.setAttribute('focusable', 'false');
  const q = <T extends Element>(id: string) => svg.querySelector(`#${id}`) as T;
  const wing = q<SVGGElement>('arara-asa');
  const box = wing.getBBox();
  return { svg, wing, pupil: q('arara-pupila'), lid: q('arara-palpebra'), wingPivot: { x: box.x + box.width * 0.12, y: box.y + box.height * 0.18 } };
}

export type Extras = { blink: number; wing: number; sway: number; bob: number };

/** Últimos valores escritos: só toca o DOM quando algo muda (sem novo desenho do SVG a cada quadro). */
const written = new WeakMap<Element, Record<string, string>>();
function write(el: Element, key: string, value: string, apply: () => void) {
  const prev = written.get(el) ?? {};
  if (prev[key] === value) return;
  prev[key] = value;
  written.set(el, prev);
  apply();
}

/** Largura base da arara na tela (px), antes da escala da estação. */
export function baseWidth(vw: number): number {
  return vw < 768 ? vw * 0.48 : Math.min(440, Math.max(240, vw * 0.26));
}

/**
 * Escreve a pose no DOM: só transform no contêiner (camada própria) e atributos nas três partes animadas.
 * `minLeft` empurra a arara para fora quando algo importante está no caminho (CTA, título).
 */
export function drawPose(parts: MascotParts | null, bird: HTMLElement, pose: Pose, extras: Extras, view: { w: number; h: number }, minLeft = 0) {
  const W = baseWidth(view.w) * pose.scale;
  const x = Math.max(view.w - pose.visible * W, minLeft);
  const y = pose.y * view.h - ART.eye.y * W + extras.bob;
  const deg = ((pose.tilt + pose.pitch * 0.35) * 180) / Math.PI + extras.sway;
  const width = `${W.toFixed(0)}px`;
  write(bird, 'width', width, () => (bird.style.width = width));
  bird.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${deg.toFixed(2)}deg)`;
  if (!parts) return { x, y, W };
  const px = (Math.max(-1, Math.min(1, pose.yaw / 0.3)) * 6).toFixed(1);
  const py = (Math.max(-1, Math.min(1, pose.pitch / 0.18)) * 4).toFixed(1);
  const pupil = `translate(${px},${py})`;
  write(parts.pupil, 't', pupil, () => parts.pupil.setAttribute('transform', pupil));
  const lid = `translate(0,${(-52 + 52 * extras.blink).toFixed(1)})`;
  write(parts.lid, 't', lid, () => parts.lid.setAttribute('transform', lid));
  const wing = `rotate(${extras.wing.toFixed(1)} ${parts.wingPivot.x.toFixed(1)} ${parts.wingPivot.y.toFixed(1)})`;
  write(parts.wing, 't', wing, () => parts.wing.setAttribute('transform', wing));
  return { x, y, W };
}
