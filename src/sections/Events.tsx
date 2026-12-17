'use client';

import { useRef, useState } from 'react';
import { EVENT_SPACES } from '@/data/events';
import { TESTIMONIALS } from '@/data/reputation';
import { Quote } from '@/components/Quote';
import { Picture } from '@/components/Picture';
import { FloorPlans, formatM } from '@/components/FloorPlan';
import { EventQuoteForm, type EventQuoteHandle } from '@/components/EventQuoteForm';
import { buttonClass } from '@/components/Button';
import { useGsap } from '@/hooks/useGsap';
import { revealMasks } from '@/animations/reveal';
import { MQ } from '@/motion/motion-config';

export function Events() {
  const root = useRef<HTMLElement>(null);
  const formRef = useRef<EventQuoteHandle>(null);
  const formBox = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<string | null>(null);
  const plans = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const [main, ...rooms] = EVENT_SPACES;

  const ask = (space: string) => {
    formBox.current?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
    formRef.current?.preselect(space);
  };

  // Apresentação espacial: as plantas começam deitadas no chão, em perspectiva, e se erguem enquanto o
  // traço é desenhado. Os cartões das salas saem de uma pilha no centro e se abrem em leque.
  useGsap(root, (tools) => {
    const { gsap } = tools;
    revealMasks(tools, root.current!);
    const rects = root.current!.querySelectorAll('.plan-rect');
    gsap.fromTo(
      rects,
      { strokeDasharray: 1, strokeDashoffset: 1 },
      { strokeDashoffset: 0, duration: 1.8, ease: 'power2.inOut', stagger: 0.2, scrollTrigger: { trigger: rects[0], start: 'top 85%', once: true } },
    );
    const mm = gsap.matchMedia();
    mm.add(MQ.tablet, () => {
      gsap.fromTo(
        plans.current,
        { rotateX: 58, transformPerspective: 1100, transformOrigin: '50% 100%' },
        { rotateX: 0, ease: 'none', scrollTrigger: { trigger: plans.current, start: 'top 95%', end: 'top 45%', scrub: true } },
      );
      const cards = Array.from(grid.current!.querySelectorAll<HTMLElement>('[data-motion="fan"]'));
      const mid = cards[Math.floor(cards.length / 2)];
      cards.forEach((card, i) => {
        const shift = () => (mid.offsetLeft - card.offsetLeft) * 0.86;
        gsap.fromTo(
          card,
          { x: shift, rotate: (i - 1) * 6, scale: 0.92 },
          { x: 0, rotate: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: grid.current, start: 'top 90%', end: 'top 35%', scrub: true, invalidateOnRefresh: true } },
        );
      });
    });
    return () => mm.revert();
  });

  return (
    <section id="eventos" ref={root} aria-labelledby="eventos-title" className="on-dark bg-mata py-[clamp(5rem,11vw,9rem)] text-cal">
      <div className="shell">
        <div className="grid gap-6 lg:grid-cols-12">
          <h2 id="eventos-title" className="text-step-4 lg:col-span-7">
            Espaços para celebrar, reunir e decidir.
          </h2>
          <p className="measure self-end text-cal/80 lg:col-span-4 lg:col-start-9">
            Salões climatizados e versáteis para convenções corporativas, casamentos, formaturas e encontros familiares.
          </p>
        </div>

        <article className="mt-14 grid overflow-hidden rounded-[var(--radius-panel)] bg-mata-2 lg:grid-cols-12">
          <div data-reveal="mask-x" className="lg:col-span-7">
            <Picture slug={main.photo.slug} alt={main.photo.alt} sizes="(min-width: 1024px) 58vw, 100vw" imgClassName="h-full min-h-[280px] w-full object-cover" />
          </div>
          <div className="p-7 sm:p-10 lg:col-span-5">
            <p className="text-[0.95rem] font-semibold text-sol">{main.kind}</p>
            <h3 className="mt-2 text-step-3">{main.name}</h3>
            {main.capacity ? <p className="mt-3 font-display text-step-2 leading-none text-sol">Até {main.capacity} pessoas</p> : null}
            <p className="mt-4 text-cal/80">{main.summary}</p>
            <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-2 text-[0.95rem] text-cal/90">
              {main.features.map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <span aria-hidden className="size-1.5 rounded-full bg-sol" />
                  {f}
                </li>
              ))}
            </ul>
            <button type="button" onClick={() => ask(main.name)} className={buttonClass('primary', 'mt-8')}>
              Solicitar orçamento para meu evento
            </button>
          </div>
        </article>

        <div className="mt-20 grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-5">
            <h3 className="text-step-3">As salas lado a lado, na mesma escala</h3>
            <p className="measure mt-3 text-cal/75">
              Cada contorno usa a largura e a profundidade oficiais da sala. Passe o cursor sobre uma sala para encontrá-la.
            </p>
          </div>
          <div ref={plans} data-motion="floor" className="lg:col-span-7">
            <FloorPlans spaces={rooms} highlight={hover} onHover={setHover} />
          </div>
        </div>

        <div ref={grid} className="mt-12 grid gap-6 md:grid-cols-3">
          {rooms.map((r, i) => (
            <article
              key={r.id}
              data-motion="fan"
              style={{ zIndex: i === 1 ? 2 : 1 }}
              onPointerEnter={() => setHover(r.id)}
              onPointerLeave={() => setHover(null)}
              onFocus={() => setHover(r.id)}
              onBlur={() => setHover(null)}
              className={`flex flex-col overflow-hidden rounded-[var(--radius-panel)] border transition-colors duration-500 ${hover === r.id ? 'border-sol/60 bg-mata-2' : 'border-white/10'}`}
            >
              <div data-reveal="mask" className="overflow-hidden">
                <Picture slug={r.photo.slug} alt={r.photo.alt} sizes="(min-width: 768px) 30vw, 100vw" imgClassName="aspect-[4/3] h-auto w-full object-cover" />
              </div>
              <div className="flex flex-1 flex-col p-6">
                <p className="text-[0.9rem] font-semibold text-sol">{r.kind}</p>
                <h3 className="mt-1 font-display text-step-2">{r.name}</h3>
                <p className="mt-2 flex flex-wrap items-baseline gap-x-3">
                  <span className="font-display text-[2rem] leading-none">{r.areaM2} m²</span>
                  <span className="text-[0.9rem] text-cal/70">
                    {formatM(r.dims!.w)} × {formatM(r.dims!.d)} m, pé-direito de {formatM(r.dims!.h)} m
                  </span>
                </p>
                <p className="mt-4 text-[0.97rem] text-cal/80">{r.summary}</p>
                <ul className="mt-4 space-y-1.5 text-[0.93rem] text-cal/90">
                  {r.features.map((f) => (
                    <li key={f} className="flex items-center gap-2">
                      <span aria-hidden className="size-1.5 rounded-full bg-onda" />
                      {f}
                    </li>
                  ))}
                </ul>
                <button type="button" onClick={() => ask(r.name)} className={buttonClass('ghost', 'mt-auto self-start !mt-7')}>
                  Solicitar orçamento<span className="sr-only"> para a {r.name}</span>
                </button>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-20">
          <h3 className="text-step-3">Quem já celebrou aqui</h3>
          <div className="mt-10 grid gap-12 md:grid-cols-2 md:gap-16">
            {TESTIMONIALS.filter((t) => t.topic === 'eventos').map((t) => (
              <Quote key={t.author} t={t} tone="dark" />
            ))}
          </div>
          <p className="mt-8 text-[0.88rem] text-cal/70">Depoimentos publicados pelo hotel em aguadasararas.com.br.</p>
        </div>

        <div ref={formBox} id="orcamento-evento" className="mt-20 grid gap-10 rounded-[var(--radius-panel)] border border-white/10 p-7 sm:p-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h3 className="text-step-3">Conte sobre o seu evento</h3>
            <p className="mt-3 text-cal/75">Com a data, o número de convidados e o formato, a equipe de eventos prepara uma proposta para você.</p>
          </div>
          <div className="lg:col-span-8">
            <EventQuoteForm ref={formRef} />
          </div>
        </div>
      </div>
    </section>
  );
}
