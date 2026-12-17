'use client';

import { useRef } from 'react';
import { Picture } from '@/components/Picture';
import { DINING } from '@/data/dining';
import { useGsap } from '@/hooks/useGsap';
import { parallax } from '@/animations/reveal';
import { revealClip } from '@/motion/section-transitions';

export function Dining() {
  const root = useRef<HTMLElement>(null);
  const night = useRef<HTMLDivElement>(null);
  const plate = useRef<HTMLDivElement>(null);
  const room = useRef<HTMLDivElement>(null);

  // Aproximação: o prato começa numa janela pequena e cresce até a moldura inteira enquanto a foto recua
  // (como chegar perto da mesa). O salão se revela de cima para baixo; a noite entra em diagonal.
  useGsap(root, (tools) => {
    const { gsap } = tools;
    const approach = { trigger: plate.current, start: 'top 95%', end: 'top 25%', scrub: true };
    gsap.fromTo(plate.current, { clipPath: 'inset(18% 26% 18% 26% round 24px)' }, { clipPath: 'inset(0% 0% 0% 0% round 24px)', ease: 'none', scrollTrigger: approach });
    gsap.fromTo(plate.current!.querySelector('img'), { scale: 1.3 }, { scale: 1, ease: 'none', scrollTrigger: approach });
    revealClip(tools, room.current, 'down', { scrub: true, start: 'top 92%', end: 'top 40%' });
    parallax(tools, night.current, -24);
    gsap.fromTo(
      night.current!.firstElementChild,
      { xPercent: -8, y: 90, rotate: -3, clipPath: 'inset(0% 0% 100% 0%)' },
      { xPercent: 0, y: 0, rotate: 0, clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: night.current, start: 'top 98%', end: 'top 45%', scrub: true } },
    );
  });

  return (
    <section id="gastronomia" ref={root} aria-labelledby="gastro-title" className="overflow-hidden bg-cal py-[clamp(5rem,11vw,9rem)]">
      <div className="shell grid gap-12 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-7">
          <div ref={plate} data-motion="approach" className="overflow-hidden rounded-[var(--radius-photo)]">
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
          <div ref={room} data-motion="drop" className="overflow-hidden rounded-[var(--radius-photo)]">
            <Picture slug={DINING.photos.room.slug} alt={DINING.photos.room.alt} sizes="(min-width: 768px) 40vw, 100vw" imgClassName="aspect-[4/5] h-auto w-full object-cover" />
          </div>
        </div>
        <div ref={night} className="md:col-span-5 md:col-start-8 md:mt-32">
          <div data-motion="diagonal" className="overflow-hidden rounded-[var(--radius-photo)]">
            <Picture slug={DINING.photos.night.slug} alt={DINING.photos.night.alt} sizes="(min-width: 768px) 40vw, 100vw" imgClassName="aspect-[4/3] h-auto w-full object-cover" />
          </div>
          <p className="mt-3 text-[0.92rem] text-tinta-2">O bar molhado e a área da piscina à noite.</p>
        </div>
      </div>
    </section>
  );
}
