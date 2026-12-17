'use client';

import { useRef } from 'react';
import { Picture } from '@/components/Picture';
import { DINING } from '@/data/dining';
import { useGsap } from '@/hooks/useGsap';
import { parallax, revealMasks } from '@/animations/reveal';

export function Dining() {
  const root = useRef<HTMLElement>(null);
  const night = useRef<HTMLDivElement>(null);

  useGsap(root, (tools) => {
    revealMasks(tools, root.current!);
    parallax(tools, night.current, -24);
  });

  return (
    <section id="gastronomia" ref={root} aria-labelledby="gastro-title" className="overflow-hidden bg-cal py-[clamp(5rem,11vw,9rem)]">
      <div className="shell grid gap-12 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-7">
          <div data-reveal="mask-x" className="overflow-hidden rounded-[var(--radius-photo)]">
            <Picture slug={DINING.photos.plate.slug} alt={DINING.photos.plate.alt} sizes="(min-width: 1024px) 55vw, 100vw" imgClassName="aspect-[3/2] h-auto w-full object-cover" />
          </div>
        </div>
        <div className="lg:col-span-5 lg:pl-6">
          <h2 id="gastro-title" className="text-step-4 text-mata">
            {DINING.title}
          </h2>
          <p className="measure mt-6 text-step-1 leading-snug text-tinta-2">{DINING.text}</p>
          <ul className="mt-10 divide-y divide-tinta/12 border-y border-tinta/12">
            {DINING.moments.map((m) => (
              <li key={m.name} className="py-5">
                <h3 className="font-display text-step-2 text-mata">{m.name}</h3>
                <p className="mt-1 text-tinta-2">{m.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="shell mt-14 grid gap-6 md:grid-cols-12 md:items-start">
        <div className="md:col-span-5 md:col-start-2">
          <div data-reveal="mask" className="overflow-hidden rounded-[var(--radius-photo)]">
            <Picture slug={DINING.photos.room.slug} alt={DINING.photos.room.alt} sizes="(min-width: 768px) 40vw, 100vw" imgClassName="aspect-[4/5] h-auto w-full object-cover" />
          </div>
        </div>
        <div ref={night} className="md:col-span-5 md:col-start-8 md:mt-32">
          <div data-reveal="mask" className="overflow-hidden rounded-[var(--radius-photo)]">
            <Picture slug={DINING.photos.night.slug} alt={DINING.photos.night.alt} sizes="(min-width: 768px) 40vw, 100vw" imgClassName="aspect-[4/3] h-auto w-full object-cover" />
          </div>
          <p className="mt-3 text-[0.92rem] text-tinta-2">O bar molhado e a área da piscina à noite.</p>
        </div>
      </div>
    </section>
  );
}
