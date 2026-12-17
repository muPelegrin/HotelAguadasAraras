'use client';

import { useMemo, useRef, useState } from 'react';
import { GALLERY, GALLERY_CATEGORIES, type GalleryCategory } from '@/data/gallery';
import { Picture } from '@/components/Picture';
import { Lightbox } from '@/components/Lightbox';
import { DayTimeline } from './DayTimeline';
import { useGsap } from '@/hooks/useGsap';
import { MQ } from '@/motion/motion-config';

/** Deriva de cada coluna da grade (px ao atravessar a tela): colunas vizinhas em velocidades diferentes. */
const COLUMN_DRIFT = [14, 52, 26, 64];

export function Gallery() {
  const [filter, setFilter] = useState<GalleryCategory | 'todas'>('todas');
  const [viewer, setViewer] = useState<number | null>(null);
  const grid = useRef<HTMLUListElement>(null);
  const items = useMemo(() => (filter === 'todas' ? GALLERY : GALLERY.filter((g) => g.category === filter)), [filter]);
  const counts = useMemo(() => Object.fromEntries(GALLERY_CATEGORIES.map((c) => [c.id, GALLERY.filter((g) => g.category === c.id).length])), []);

  // Grade editorial: cada coluna anda numa velocidade (o botão de cada foto se move; o item mantém a entrada em CSS).
  useGsap(
    grid,
    ({ gsap }) => {
      const mm = gsap.matchMedia();
      mm.add(MQ.desktop, () => {
        const buttons = Array.from(grid.current!.querySelectorAll<HTMLElement>('li > button'));
        const lefts = [...new Set(buttons.map((b) => b.offsetLeft))].sort((a, b) => a - b);
        buttons.forEach((b) => {
          const drift = COLUMN_DRIFT[lefts.indexOf(b.offsetLeft) % COLUMN_DRIFT.length];
          gsap.fromTo(b, { y: drift }, { y: -drift, ease: 'none', scrollTrigger: { trigger: grid.current, start: 'top bottom', end: 'bottom top', scrub: true } });
        });
      });
      return () => mm.revert();
    },
    [filter],
  );

  const filters: { id: GalleryCategory | 'todas'; label: string; count: number }[] = [
    { id: 'todas', label: 'Todas', count: GALLERY.length },
    ...GALLERY_CATEGORIES.map((c) => ({ id: c.id, label: c.label, count: counts[c.id] })),
  ];

  return (
    <section id="galeria" aria-label="Galeria de fotos" className="bg-cal">
      <DayTimeline />

      <div className="shell py-[clamp(4rem,9vw,7rem)]">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <h3 className="text-step-3 text-mata">Todas as fotos do hotel</h3>
          <div role="group" aria-label="Filtrar fotos" className="no-scrollbar -mx-[var(--gutter)] flex gap-2 overflow-x-auto px-[var(--gutter)] lg:mx-0 lg:max-w-[62%] lg:flex-wrap lg:justify-end lg:overflow-visible lg:px-0">
            {filters.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={filter === f.id}
                onClick={() => setFilter(f.id)}
                className="shrink-0 rounded-full border border-tinta/15 px-4 py-2.5 text-[0.95rem] text-tinta transition-colors hover:border-tinta aria-pressed:border-mata aria-pressed:bg-mata aria-pressed:text-cal"
              >
                {f.label} <span className="tabular-nums opacity-75">{f.count}</span>
              </button>
            ))}
          </div>
        </div>

        <ul ref={grid} data-testid="gallery-grid" key={filter} className="gallery-grid mt-10 columns-2 gap-3 md:columns-3 md:gap-4 xl:columns-4">
          {items.map((g, i) => (
            <li key={g.slug} data-category={g.category} className="mb-3 break-inside-avoid md:mb-4" style={{ '--i': i } as React.CSSProperties}>
              <button
                type="button"
                onClick={(e) => {
                  e.currentTarget.focus();
                  setViewer(i);
                }}
                className="group relative block w-full overflow-hidden rounded-[var(--radius-photo)]"
              >
                <Picture slug={g.slug} alt={g.alt} sizes="(min-width: 1280px) 24vw, (min-width: 768px) 32vw, 48vw" imgClassName="h-auto w-full transition-transform duration-[1.4s] ease-[var(--ease-water)] group-hover:scale-[1.05]" />
                <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-2 bg-[linear-gradient(0deg,rgb(8_22_17/0.7),rgb(8_22_17/0))] p-3 pt-10 text-left text-[0.85rem] text-white opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                  {g.alt}
                </span>
                <span className="sr-only">Ampliar foto</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <Lightbox items={items} index={viewer} label="Galeria" onClose={() => setViewer(null)} onIndex={setViewer} />
    </section>
  );
}
