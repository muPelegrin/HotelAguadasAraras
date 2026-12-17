'use client';

import { useEffect, useRef } from 'react';
import { getGsap } from '@/animations/gsap';
import { MascotController } from './mascot-controller';
import { trackCursor, type Point } from './mascot-cursor-tracking';
import { STATIONS } from './mascot-scroll-states';
import { ART, baseWidth, drawPose, loadMascotSvg, type MascotParts } from './mascot-renderer';
import type { MascotState, Station, StationId } from './mascot-states';

/** O que a arara nunca cobre: botões e links do cabeçalho e do topo, títulos, o convite final, WhatsApp e barra de reserva. */
const AVOID = [
  'header a',
  'header button',
  '#inicio .hero-word',
  '#inicio a',
  '#inicio button',
  '#inicio form',
  '[data-station="final"] h2',
  '[data-station="final"] a',
  '[data-station="final"] button',
  '[data-mascot-avoid]',
].join(',');

type IdleWindow = Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };

/**
 * A arara da marca espiando pela borda direita (Peek-a-boo + quebra de moldura). Uma camada fixa que nunca
 * recebe cliques nem gera rolagem horizontal; o desenho é o SVG da arara do logotipo, inserido inline.
 * Estações ligadas à rolagem; um laço de quadros que só roda enquanto ela está em cena ou se movendo.
 */
export function Mascot() {
  const layer = useRef<HTMLDivElement>(null);
  const bird = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = layer.current!;
    const birdEl = bird.current!;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = window.matchMedia('(pointer: fine)').matches;
    const view = { w: window.innerWidth, h: window.innerHeight };
    const phone = () => view.w < 768;
    const c = new MascotController(view);
    let parts: MascotParts | null = null;
    let raf = 0;
    let frames = 0;
    let last = 0;
    let t0 = performance.now();
    let flutterAt = -10;
    let cursor: Point | null = null;
    let gazeUntil = 0;
    let lastPointer = 0;
    let sleep: number | undefined;
    let disposed = false;
    const cleanups: (() => void)[] = [];

    const station = (id: StationId) => STATIONS.find((s) => s.id === id)!;
    const allowed = (s: Station) => !phone() || s.mobile;

    const setState = (s: MascotState) => {
      if (s === c.state) return;
      c.setState(s);
      el.dataset.mascotState = s;
      if (s === 'reveal' || s === 'reaction') flutterAt = (performance.now() - t0) / 1000;
      wake();
    };
    const enter = (id: StationId, s: MascotState = 'reveal') => {
      const st = station(id);
      if (!allowed(st)) return;
      c.setStation(id);
      el.dataset.mascotStation = id;
      setState(s);
    };
    const leave = (id: StationId) => {
      if (c.station.id === id) setState('retreat');
    };

    /** Retângulo da foto que fica na frente da arara, na estação atual (null se não houver). */
    const behindRect = () => {
      const sel = c.station.behind;
      if (!sel || c.state === 'hidden') return null;
      const target = document.querySelector(sel);
      return target ? target.getBoundingClientRect() : null;
    };

    // Títulos são medidos pelas linhas de texto (a caixa do bloco pode ser bem mais larga que o texto).
    const range = document.createRange();
    const rectsOf = (a: Element): DOMRect[] => {
      if (!a.matches('h1, h2, h3')) return [a.getBoundingClientRect()];
      range.selectNodeContents(a);
      return Array.from(range.getClientRects());
    };
    const avoidLeft = (top: number, bottom: number) => {
      let left = 0;
      document.querySelectorAll(AVOID).forEach((a) => {
        for (const r of rectsOf(a)) {
          if (r.width === 0 || r.height === 0 || r.bottom <= top || r.top >= bottom || r.right <= 0 || r.left >= view.w) continue;
          left = Math.max(left, r.right + 24);
        }
      });
      return left;
    };

    const draw = (time: number, animate: boolean) => {
      const t = (time - t0) / 1000;
      const behind = behindRect();
      if (behind) c.target.y = Math.min(0.8, Math.max(0.12, (behind.top - 0.07 * baseWidth(view.w) * c.pose.scale) / view.h));
      const W = baseWidth(view.w) * c.pose.scale;
      const top = c.pose.y * view.h - ART.eye.y * W;
      const minLeft = avoidLeft(top + 0.08 * W, top + 0.92 * W);
      const k = Math.min(1, Math.max(0, t - flutterAt) / 0.9);
      // Balanço e respiração ficam no CSS (compositor); aqui só o que reage: piscada e bater de asa.
      const extras = animate ? { blink: c.blinkAt(t), wing: k < 1 ? -6 * Math.sin(k * Math.PI * 4) * (1 - k) : 0, sway: 0, bob: 0 } : { blink: 0, wing: 0, sway: 0, bob: 0 };
      drawPose(parts, birdEl, c.pose, extras, view, minLeft);
      // A foto-âncora fica NA FRENTE: recorta a área dela da camada da arara.
      if (behind) {
        const x1 = Math.max(0, behind.left), x2 = Math.min(view.w, behind.right), y1 = Math.max(0, behind.top), y2 = Math.min(view.h, behind.bottom);
        el.style.clipPath = x2 > x1 && y2 > y1 ? `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${x1}px ${y1}px, ${x2}px ${y1}px, ${x2}px ${y2}px, ${x1}px ${y2}px, ${x1}px ${y1}px)` : 'none';
      } else if (el.style.clipPath) el.style.clipPath = '';
    };

    const settled = () => (c.state === 'retreat' || c.state === 'hidden') && c.pose.visible < 0.002;

    const frame = (time: number) => {
      raf = 0;
      if (disposed || document.hidden) return;
      const dt = last ? Math.min(0.05, (time - last) / 1000) : 1 / 60;
      last = time;
      // Olhar: cursor (desktop) ou direção da rolagem (toque), sempre dentro de ângulos pequenos.
      c.look(cursor && fine ? cursor : performance.now() < gazeUntil ? cursor : null);
      if (fine && cursor && (c.state === 'reveal' || c.state === 'reaction')) {
        const eye = c.eye();
        const d = Math.hypot(cursor.x - eye.x, cursor.y - eye.y);
        if (c.state === 'reveal' && d < 260) setState('reaction');
        else if (c.state === 'reaction' && d > 380) setState('reveal');
      }
      c.tick(dt);
      draw(time, true);
      frames += 1;
      el.dataset.frames = String(frames);
      if (settled()) {
        c.setState('hidden');
        el.dataset.mascotState = 'hidden';
        el.style.clipPath = '';
        last = 0;
        return;
      }
      // Parada e sem nada acontecendo: o laço dorme até a próxima piscada (ou até a rolagem/cursor acordá-lo).
      const t = (time - t0) / 1000;
      const now = performance.now();
      const busy =
        !c.settled() || c.blinkAt(t) > 0 || t - flutterAt < 0.9 || now - lastPointer < 600 || now < gazeUntil || (c.station.behind && c.state !== 'retreat');
      if (busy) {
        raf = requestAnimationFrame(frame);
        return;
      }
      last = 0;
      sleep = window.setTimeout(wake, Math.max(16, (c.nextBlinkAfter(t) - t) * 1000));
    };
    function wake() {
      if (sleep !== undefined) {
        window.clearTimeout(sleep);
        sleep = undefined;
      }
      if (reduced || disposed || raf || document.hidden) return;
      raf = requestAnimationFrame(frame);
    }

    // ——— Movimento reduzido: nada contínuo. Aparece parada no topo e no final, sem transições. ———
    const placeStill = (id: StationId | null) => {
      if (id) {
        c.setStation(id);
        c.setState('reveal');
      } else c.setState('hidden');
      c.pose = { ...c.target };
      el.dataset.mascotStation = id ?? '';
      el.dataset.mascotState = id ? 'reveal' : 'hidden';
      draw(performance.now(), false);
    };

    const mount = async () => {
      try {
        parts = await loadMascotSvg(host.current!);
      } catch {
        return;
      }
      if (disposed) return;
      t0 = performance.now();
      if (reduced) {
        const io = new IntersectionObserver(
          (entries) => {
            for (const e of entries) {
              const id = (e.target as HTMLElement).id === 'inicio' ? 'hero' : 'final';
              if (e.isIntersecting) placeStill(id);
              else if (c.station.id === id) placeStill(null);
            }
          },
          { threshold: 0.5 },
        );
        const hero = document.getElementById('inicio');
        const fin = document.querySelector('[data-station="final"]');
        if (hero) io.observe(hero);
        if (fin) io.observe(fin);
        cleanups.push(() => io.disconnect());
        return;
      }

      const { ScrollTrigger } = getGsap();
      const triggers: ReturnType<typeof ScrollTrigger.create>[] = [];
      // Topo: espia depois que o título entra; a primeira rolagem a faz recuar.
      const heroTimer = window.setTimeout(() => {
        if (window.scrollY < window.innerHeight * 0.3) {
          enter('hero', 'peek');
          window.setTimeout(() => c.station.id === 'hero' && c.state === 'peek' && setState('reveal'), 1100);
        }
      }, 900);
      cleanups.push(() => window.clearTimeout(heroTimer));
      triggers.push(
        ScrollTrigger.create({ trigger: '#inicio', start: 'top top', end: '30% top', onLeave: () => leave('hero'), onEnterBack: () => enter('hero') }),
      );
      const lazer = document.querySelector('[data-station="lazer"]') as HTMLElement | null;
      if (lazer) {
        triggers.push(
          ScrollTrigger.create({
            trigger: lazer,
            start: 'top 30%',
            end: () => `+=${lazer.offsetHeight * 1.3}`,
            onEnter: () => enter('lazer'),
            onEnterBack: () => enter('lazer'),
            onLeave: () => leave('lazer'),
            onLeaveBack: () => leave('lazer'),
          }),
        );
      }
      const fin = document.querySelector('[data-station="final"]');
      if (fin) {
        triggers.push(ScrollTrigger.create({ trigger: fin, start: 'top 55%', onEnter: () => enter('final'), onLeaveBack: () => leave('final') }));
      }
      cleanups.push(() => triggers.forEach((t) => t.kill()));

      // "Um dia": a estação acompanha a foto-âncora andando na trilha horizontal (posição, não rolagem vertical).
      const timeline = document.querySelector('[data-testid="day-timeline"]');
      const diaPhoto = () => document.querySelector('[data-mascot-behind="dia"]');
      let timelineOn = false;
      const checkDia = () => {
        if (!timelineOn || phone()) return;
        const p = diaPhoto();
        if (!p) return;
        const r = p.getBoundingClientRect();
        const W = baseWidth(view.w) * station('dia').scale;
        const near = r.right > view.w - 0.6 * W && r.left < view.w + 24 && r.bottom > 0 && r.top < view.h;
        if (near && (c.station.id !== 'dia' || c.state === 'retreat' || c.state === 'hidden')) enter('dia');
        else if (!near && c.station.id === 'dia' && c.state !== 'retreat' && c.state !== 'hidden') leave('dia');
      };
      if (timeline) {
        const io = new IntersectionObserver(([e]) => {
          timelineOn = e.isIntersecting;
          if (!timelineOn) leave('dia');
        });
        io.observe(timeline);
        cleanups.push(() => io.disconnect());
      }

      let lastY = window.scrollY;
      const onScroll = () => {
        checkDia();
        if (!fine) {
          // Toque: a arara olha na direção da rolagem por um instante.
          const dir = Math.sign(window.scrollY - lastY);
          const eye = c.eye();
          cursor = { x: eye.x - 420, y: eye.y + dir * 280 };
          gazeUntil = performance.now() + 900;
        }
        lastY = window.scrollY;
        wake();
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      cleanups.push(() => window.removeEventListener('scroll', onScroll));
      if (fine)
        cleanups.push(
          trackCursor((p) => {
            cursor = p;
            lastPointer = performance.now();
            if (c.state !== 'hidden') wake();
          }),
        );
    };

    const onResize = () => {
      view.w = window.innerWidth;
      view.h = window.innerHeight;
      c.setViewport(view);
      if (reduced) draw(performance.now(), false);
      else wake();
    };
    const onVisibility = () => {
      if (!document.hidden) {
        last = 0;
        wake();
      }
    };
    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVisibility);

    // Carrega depois do conteúdo principal, quando o navegador fica ocioso.
    const w = window as IdleWindow;
    let idle: number | undefined;
    const start = () => {
      idle = w.requestIdleCallback ? w.requestIdleCallback(() => void mount(), { timeout: 1500 }) : window.setTimeout(() => void mount(), 300);
    };
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });

    return () => {
      disposed = true;
      if (raf) cancelAnimationFrame(raf);
      if (sleep !== undefined) window.clearTimeout(sleep);
      if (idle !== undefined) {
        if (w.cancelIdleCallback) w.cancelIdleCallback(idle);
        else window.clearTimeout(idle);
      }
      window.removeEventListener('load', start);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
      cleanups.forEach((f) => f());
    };
  }, []);

  return (
    <div id="mascot" ref={layer} aria-hidden="true" data-mascot-state="hidden" data-mascot-station="" data-frames="0" className="mascot-layer">
      <div ref={bird} className="mascot-bird">
        <div ref={host} className="mascot-svg" />
      </div>
    </div>
  );
}
