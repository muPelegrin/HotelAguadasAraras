'use client';

import { useCallback, useEffect, useRef, useState, type PointerEvent as RPointerEvent } from 'react';
import { Dialog } from './Dialog';
import { Picture } from './Picture';
import { ChevronLeft, ChevronRight, CloseIcon } from './icons';

export type LightboxItem = { slug: string; alt: string; caption?: string };

type Props = {
  items: LightboxItem[];
  index: number | null;
  label: string;
  onClose: () => void;
  onIndex: (i: number) => void;
};

/** Visualizador em tela cheia: setas, teclado, gesto de arrastar e zoom por clique (com arraste para mover). */
export function Lightbox({ items, index, label, onClose, onIndex }: Props) {
  const open = index !== null;
  const i = index ?? 0;
  const item = items[i];
  const [zoom, setZoom] = useState<{ on: boolean; x: number; y: number }>({ on: false, x: 50, y: 50 });
  const swipe = useRef<{ x: number; y: number; t: number } | null>(null);

  const go = useCallback(
    (delta: number) => {
      setZoom({ on: false, x: 50, y: 50 });
      onIndex((i + delta + items.length) % items.length);
    },
    [i, items.length, onIndex],
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, go]);

  const onPointerDown = (e: RPointerEvent<HTMLDivElement>) => {
    swipe.current = { x: e.clientX, y: e.clientY, t: performance.now() };
  };
  const onPointerMove = (e: RPointerEvent<HTMLDivElement>) => {
    if (!zoom.on) return;
    const r = e.currentTarget.getBoundingClientRect();
    setZoom({ on: true, x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
  };
  const onPointerUp = (e: RPointerEvent<HTMLDivElement>) => {
    const s = swipe.current;
    swipe.current = null;
    if (!s) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (!zoom.on && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) && performance.now() - s.t < 600) {
      go(dx < 0 ? 1 : -1);
      return;
    }
    if (Math.abs(dx) < 6 && Math.abs(dy) < 6) {
      const r = e.currentTarget.getBoundingClientRect();
      setZoom((z) => ({ on: !z.on, x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 }));
    }
  };

  return (
    <Dialog
      open={open}
      onClose={() => {
        setZoom({ on: false, x: 50, y: 50 });
        onClose();
      }}
      label={item ? `${label}, foto ${i + 1} de ${items.length}` : label}
      variant="media"
      className="on-dark"
    >
      {open && item ? (
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
            <p className="text-[0.9rem] tabular-nums text-white/75" aria-live="polite">
              {i + 1} / {items.length}
            </p>
            <form method="dialog">
              <button type="submit" className="grid size-11 place-items-center rounded-full text-white hover:bg-white/10">
                <CloseIcon className="size-6" />
                <span className="sr-only">Fechar visualizador</span>
              </button>
            </form>
          </div>
          <div className="relative min-h-0 flex-1">
            <div
              className={`absolute inset-0 touch-pan-y select-none overflow-hidden ${zoom.on ? 'cursor-zoom-out' : 'cursor-zoom-in'}`}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              data-testid="lightbox-stage"
            >
              <Picture
                key={item.slug}
                slug={item.slug}
                alt={item.alt}
                sizes="100vw"
                priority
                placeholder={false}
                className="absolute inset-0"
                imgClassName="lightbox-img h-full w-full object-contain transition-transform duration-500 ease-[var(--ease-water)]"
                style={{
                  ['--zx' as string]: `${zoom.x}%`,
                  ['--zy' as string]: `${zoom.y}%`,
                  ['--zs' as string]: zoom.on ? '2.2' : '1',
                }}
              />
            </div>
            <button
              type="button"
              onClick={() => go(-1)}
              className="absolute left-2 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-black/35 text-white backdrop-blur hover:bg-black/55 sm:left-5"
            >
              <ChevronLeft className="size-6" />
              <span className="sr-only">Foto anterior</span>
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              className="absolute right-2 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-black/35 text-white backdrop-blur hover:bg-black/55 sm:right-5"
            >
              <ChevronRight className="size-6" />
              <span className="sr-only">Próxima foto</span>
            </button>
          </div>
          <p className="px-4 py-4 text-center text-[0.95rem] text-white/85 sm:px-6">{item.caption ?? item.alt}</p>
        </div>
      ) : null}
    </Dialog>
  );
}
