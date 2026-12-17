'use client';

import { useRef, useState, type KeyboardEvent, type PointerEvent as RPointerEvent } from 'react';
import { Picture } from './Picture';
import { ChevronLeft, ChevronRight } from './icons';
import type { Photo } from '@/data/suites';

type Props = {
  slides: Photo[];
  label: string;
  sizes: string;
  onExpand?: (index: number) => void;
};

/**
 * Carrossel acessível: setas, indicadores, teclado (←/→ com foco no carrossel), arraste no toque
 * e anúncio da posição para leitores de tela.
 */
export function Carousel({ slides, label, sizes, onExpand }: Props) {
  const [index, setIndex] = useState(0);
  const start = useRef<{ x: number; y: number } | null>(null);
  const n = slides.length;
  const go = (i: number) => setIndex((i + n) % n);

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      go(index + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      go(index - 1);
    }
  };
  const onDown = (e: RPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') start.current = { x: e.clientX, y: e.clientY };
  };
  const onUp = (e: RPointerEvent<HTMLDivElement>) => {
    const s = start.current;
    start.current = null;
    if (!s) return;
    const dx = e.clientX - s.x;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - s.y)) go(index + (dx < 0 ? 1 : -1));
  };

  return (
    <div role="region" aria-roledescription="carrossel" aria-label={label} onKeyDown={onKey} className="group/car relative">
      <div className="relative overflow-hidden rounded-[var(--radius-photo)] bg-mata" onPointerDown={onDown} onPointerUp={onUp}>
        <div
          className="flex touch-pan-y transition-transform duration-700 ease-[var(--ease-water)] motion-reduce:transition-none"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {slides.map((s, i) => (
            <div
              key={s.slug}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} de ${n}`}
              aria-hidden={i !== index}
              className="w-full shrink-0"
            >
              <Picture slug={s.slug} alt={s.alt} sizes={sizes} imgClassName="aspect-[3/2] h-auto w-full object-cover" />
            </div>
          ))}
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-[linear-gradient(0deg,rgb(8_22_17/0.55),rgb(8_22_17/0))] p-4 pt-14">
          <ol className="pointer-events-auto flex gap-1.5" aria-label="Fotos">
            {slides.map((s, i) => (
              <li key={s.slug}>
                <button
                  type="button"
                  onClick={() => go(i)}
                  aria-current={i === index ? 'true' : undefined}
                  className="group/dot grid h-8 w-7 place-items-center"
                >
                  <span className={`block h-1 rounded-full bg-white transition-all duration-500 ${i === index ? 'w-6 opacity-100' : 'w-2.5 opacity-55 group-hover/dot:opacity-90'}`} />
                  <span className="sr-only">Ir para a foto {i + 1}</span>
                </button>
              </li>
            ))}
          </ol>
          <p data-testid="carousel-status" aria-live="polite" className="text-[0.85rem] tabular-nums text-white/85">
            Foto {index + 1} de {n}
          </p>
        </div>

        {onExpand ? (
          <button
            type="button"
            onClick={() => onExpand(index)}
            className="absolute right-3 top-3 rounded-full bg-black/35 px-3.5 py-2 text-[0.85rem] font-medium text-white opacity-90 backdrop-blur transition hover:bg-black/55 focus-visible:opacity-100 md:opacity-0 md:group-hover/car:opacity-100"
          >
            Ampliar foto
          </button>
        ) : null}
      </div>

      <div className="mt-3 flex justify-end gap-2">
        <button
          type="button"
          onClick={() => go(index - 1)}
          className="grid size-11 place-items-center rounded-full border border-tinta/20 text-tinta transition-colors hover:border-tinta hover:bg-tinta hover:text-cal"
        >
          <ChevronLeft className="size-5" />
          <span className="sr-only">Foto anterior</span>
        </button>
        <button
          type="button"
          onClick={() => go(index + 1)}
          className="grid size-11 place-items-center rounded-full border border-tinta/20 text-tinta transition-colors hover:border-tinta hover:bg-tinta hover:text-cal"
        >
          <ChevronRight className="size-5" />
          <span className="sr-only">Próxima foto</span>
        </button>
      </div>
    </div>
  );
}
