'use client';

import { useRef, useState } from 'react';
import { DAY_TIMELINE } from '@/data/gallery';
import { Picture } from '@/components/Picture';
import { useGsap } from '@/hooks/useGsap';
import { timelineDepth } from '@/motion/gallery-scroll';

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Cor do fundo ao longo do dia: interpola entre os tons das paradas vizinhas. */
export function toneAt(f: number): string {
  const max = DAY_TIMELINE.length - 1;
  const clamped = Math.min(max, Math.max(0, f));
  const i = Math.min(max - 1, Math.floor(clamped));
  const t = clamped - i;
  const a = hexToRgb(DAY_TIMELINE[i].tone);
  const b = hexToRgb(DAY_TIMELINE[i + 1].tone);
  const c = a.map((v, k) => Math.round(v + (b[k] - v) * t));
  return `rgb(${c[0]} ${c[1]} ${c[2]})`;
}

/** Proporções e larguras alternadas: a trilha tem ritmo, não uma fila de fotos iguais. */
const FRAMES = [
  { ratio: 'aspect-[4/5]', width: 'md:w-[25vw] md:max-w-[400px]' },
  { ratio: 'aspect-[4/3]', width: 'md:w-[31vw] md:max-w-[480px]' },
  { ratio: 'aspect-square', width: 'md:w-[26vw] md:max-w-[420px]' },
  { ratio: 'aspect-[3/2]', width: 'md:w-[33vw] md:max-w-[520px]' },
];

/**
 * "Um dia no Água das Araras": rolagem horizontal fixada (desktop) em que o fundo atravessa a paleta da arara,
 * do verde da manhã ao azul profundo da noite. Horários lidos das próprias fotos oficiais.
 * No celular e com movimento reduzido, vira uma faixa de rolagem horizontal nativa.
 */
export function DayTimeline() {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLOListElement>(null);
  const [stop, setStop] = useState(0);
  const current = useRef(0);
  const ink = DAY_TIMELINE[stop].ink;

  useGsap(root, (tools) => {
    const { gsap } = tools;
    const mm = gsap.matchMedia();
    mm.add('(min-width: 768px)', () => {
      const el = track.current!;
      const box = root.current!;
      box.dataset.animated = 'true';
      const distance = () => Math.max(0, el.scrollWidth - window.innerWidth);
      const n = DAY_TIMELINE.length - 1;
      // Profundidade: a parada no centro cresce, a foto desliza dentro da moldura e o horário anda à frente.
      const depth = timelineDepth(tools, el, Array.from(el.querySelectorAll<HTMLElement>('[data-timeline-item]')));
      gsap.to(el, {
        x: () => -distance(),
        ease: 'none',
        onUpdate: depth.update,
        scrollTrigger: {
          trigger: box,
          start: 'top top',
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
          onRefresh: () => {
            depth.measure();
            depth.update();
          },
          onUpdate: (self) => {
            const f = self.progress * n;
            box.style.backgroundColor = toneAt(f);
            const s = Math.round(f);
            if (s !== current.current) {
              current.current = s;
              setStop(s);
            }
          },
        },
      });
      return () => {
        depth.reset();
        delete box.dataset.animated;
        box.style.backgroundColor = '';
      };
    });
    return () => mm.revert();
  });

  return (
    <div
      ref={root}
      data-testid="day-timeline"
      data-stop={stop}
      data-ink={ink}
      className="day-timeline relative overflow-hidden bg-mata transition-colors duration-500 md:min-h-[100svh]"
    >
      <ol
        ref={track}
        data-testid="day-timeline-track"
        aria-label="Um dia no Água das Araras, em fotos com o horário em que foram feitas"
        className="day-track no-scrollbar flex snap-x snap-mandatory scroll-px-[var(--gutter)] gap-6 overflow-x-auto px-[var(--gutter)] py-16 md:min-h-[100svh] md:items-center md:gap-12 md:py-0"
      >
        <li className="w-[78vw] shrink-0 snap-start self-center md:w-[34vw] md:max-w-[520px]">
          <h2 className="text-step-4">Um dia no Água das Araras</h2>
          <p className="mt-5 max-w-[36ch] opacity-85">
            Do primeiro mergulho à lua sobre as palmeiras. Os horários são os que ficaram gravados nas próprias fotos do hotel.
          </p>
          <p aria-hidden className="mt-8 hidden text-[0.9rem] opacity-70 md:block">
            Continue rolando
          </p>
        </li>
        {DAY_TIMELINE.map((s, i) => (
          <li
            key={s.slug}
            data-timeline-item
            data-station={i === 5 ? 'dia' : undefined}
            className={`w-[78vw] shrink-0 snap-start ${FRAMES[i % FRAMES.length].width} ${i % 2 ? 'md:self-end md:pb-[8vh]' : 'md:self-start md:pt-[12vh]'}`}
          >
            <p className="font-display text-[clamp(2.6rem,5vw,4.6rem)] leading-none tabular-nums">
              <time className="inline-block">{s.time}</time>
            </p>
            <div data-mascot-behind={i === 5 ? 'dia' : undefined} className="mt-4 overflow-hidden rounded-[var(--radius-photo)]">
              <Picture
                slug={s.slug}
                alt={s.alt}
                sizes="(min-width: 768px) 30vw, 78vw"
                imgClassName={`${FRAMES[i % FRAMES.length].ratio} h-auto w-full object-cover md:scale-[1.18]`}
              />
            </div>
            <p className="mt-3 max-w-[34ch] text-[0.98rem] opacity-90">{s.caption}</p>
          </li>
        ))}
        <li aria-hidden className="w-[2vw] shrink-0" />
      </ol>
    </div>
  );
}
