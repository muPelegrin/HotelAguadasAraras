'use client';

import { useRef } from 'react';
import { Picture } from '@/components/Picture';
import { PawIcon } from '@/components/icons';
import { ABOUT } from '@/data/leisure';
import { WHATSAPP } from '@/data/hotel';
import { useGsap } from '@/hooks/useGsap';
import { parallax, revealMasks } from '@/animations/reveal';

export function About() {
  const root = useRef<HTMLElement>(null);
  const main = useRef<HTMLDivElement>(null);
  const detail = useRef<HTMLDivElement>(null);

  // Duas fotos em velocidades diferentes: a de trás quase parada, a da frente sobe mais rápido.
  useGsap(root, (tools) => {
    revealMasks(tools, root.current!);
    parallax(tools, main.current, 10);
    parallax(tools, detail.current, -34);
  });

  return (
    <section id="hotel" ref={root} aria-labelledby="hotel-title" className="relative overflow-hidden py-[clamp(5rem,12vw,10rem)]">
      <div className="shell grid gap-14 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-6 lg:pt-6">
          <h2 id="hotel-title" className="text-step-4 text-mata">
            A calma da zona rural e um atendimento que acolhe.
          </h2>
          <p className="measure mt-8 text-step-1 leading-snug text-tinta">{ABOUT.lead}</p>
          <p className="measure mt-5 text-tinta-2">{ABOUT.text}</p>

          <dl className="measure mt-10 divide-y divide-tinta/12 border-y border-tinta/12">
            {ABOUT.facts.map((f) => (
              <div key={f.title} className="grid items-baseline gap-1 py-4 sm:grid-cols-[14.5rem_1fr] sm:gap-6">
                <dt className="flex items-center gap-2 font-semibold text-mata">
                  {f.title === 'Pet friendly' ? <PawIcon className="size-5 text-folha" /> : null}
                  {f.title}
                </dt>
                <dd className="text-[0.97rem] text-tinta-2">
                  {f.text}
                  {f.title === 'Pet friendly' ? (
                    <>
                      {' '}
                      <a href={WHATSAPP.pets} target="_blank" rel="noopener noreferrer" className="font-semibold text-piscina underline underline-offset-4">
                        Consultar pelo WhatsApp<span className="sr-only"> (abre em nova aba)</span>
                      </a>
                    </>
                  ) : null}
                </dd>
              </div>
            ))}
          </dl>

          <figure className="mt-12 border-l-2 border-sol pl-6">
            <blockquote className="font-display text-step-2 leading-tight text-mata">“{ABOUT.mission}”</blockquote>
            <figcaption className="mt-3 text-[0.92rem] text-tinta-2">Missão do Hotel Água das Araras</figcaption>
          </figure>
        </div>

        <div className="relative h-[clamp(520px,128vw,760px)] lg:col-span-6 lg:col-start-7 lg:h-[min(64vw,800px)]">
          <div ref={main} className="absolute right-0 top-0 w-[78%] lg:w-[72%]">
            <div data-reveal="mask" className="overflow-hidden rounded-[var(--radius-photo)]">
              <Picture
                slug={ABOUT.photos.main.slug}
                alt={ABOUT.photos.main.alt}
                sizes="(min-width: 1024px) 38vw, 78vw"
                imgClassName="aspect-[4/5] h-auto w-full object-cover"
              />
            </div>
          </div>
          <div ref={detail} className="absolute bottom-0 left-0 w-[50%] lg:bottom-auto lg:top-[47%] lg:w-[46%]">
            <div data-reveal="mask" className="overflow-hidden rounded-[var(--radius-photo)] border-[6px] border-cal shadow-[var(--shadow-soft)]">
              <Picture
                slug={ABOUT.photos.detail.slug}
                alt={ABOUT.photos.detail.alt}
                sizes="(min-width: 1024px) 24vw, 50vw"
                imgClassName="aspect-[3/4] h-auto w-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
