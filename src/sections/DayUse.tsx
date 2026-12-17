'use client';

import { useRef } from 'react';
import { Picture } from '@/components/Picture';
import { buttonClass } from '@/components/Button';
import { ExternalIcon, WhatsAppIcon } from '@/components/icons';
import { DAY_USE } from '@/data/dayuse';
import { WHATSAPP } from '@/data/hotel';
import { useGsap } from '@/hooks/useGsap';
import { revealClip } from '@/motion/section-transitions';
import { layerParallax } from '@/motion/parallax-controller';

function Check() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden className="mt-1 size-4 shrink-0 text-folha" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="m4 10.5 4 4 8-9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function DayUse() {
  const root = useRef<HTMLElement>(null);
  const photo = useRef<HTMLDivElement>(null);
  const ticket = useRef<HTMLDivElement>(null);

  // O dia se abre a partir do ingresso: a foto é revelada num círculo que nasce no centro do ingresso e cresce
  // com a rolagem. O ingresso fica num plano mais próximo (corre mais rápido), entra inclinado e assenta.
  useGsap(root, (tools) => {
    const { gsap } = tools;
    const box = root.current!.getBoundingClientRect();
    const t = ticket.current!.getBoundingClientRect();
    const origin = { x: ((t.left + t.width / 2 - box.left) / box.width) * 100, y: ((t.top + t.height / 2 - box.top) / box.height) * 100 };
    revealClip(tools, photo.current, 'circle', { scrub: true, origin, trigger: root.current!, start: 'top 85%', end: 'top 5%' });
    gsap.fromTo(photo.current, { scale: 1.16 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true } });
    layerParallax(tools, root.current!);
    gsap.fromTo(
      ticket.current,
      { rotate: -5, yPercent: 14, opacity: 0 },
      { rotate: 0, yPercent: 0, opacity: 1, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: ticket.current, start: 'top 85%', once: true } },
    );
    gsap.from(ticket.current!.querySelectorAll('li'), { x: 14, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.07, delay: 0.25, scrollTrigger: { trigger: ticket.current, start: 'top 85%', once: true } });
  });

  return (
    <section id="day-use" ref={root} aria-labelledby="dayuse-title" className="relative isolate overflow-hidden bg-piscina">
      <div ref={photo} data-motion="iris" className="absolute inset-0 -z-10 will-change-transform">
        <Picture slug={DAY_USE.photo.slug} alt={DAY_USE.photo.alt} sizes="100vw" className="absolute inset-0" imgClassName="h-full w-full object-cover" />
      </div>
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(5_45_84/0.82)_0%,rgb(5_45_84/0.45)_45%,rgb(5_45_84/0.15)_100%)]" />

      <div className="shell grid min-h-[100svh] items-center gap-12 py-[clamp(5rem,10vw,8rem)] lg:grid-cols-12">
        <div className="on-dark text-white lg:col-span-6">
          <h2 id="dayuse-title" className="text-step-4">
            Um dia inteiro aqui, sem precisar pernoitar.
          </h2>
          <p className="measure mt-6 text-step-1 leading-snug text-white/90">{DAY_USE.intro}</p>
          <p className="mt-8 inline-flex max-w-[46ch] items-start gap-3 rounded-2xl bg-sol px-5 py-4 text-tinta">
            <span aria-hidden className="mt-1.5 size-2 shrink-0 rounded-full bg-arara" />
            <span>
              <strong className="font-semibold">Reserva antecipada obrigatória.</strong> Os ingressos têm vagas limitadas por dia.
            </span>
          </p>
        </div>

        <div data-depth="1.35" className="lg:col-span-5 lg:col-start-8">
        <div ref={ticket}>
          <div className="ticket relative bg-white text-tinta shadow-[var(--shadow-float)]">
            <div className="p-7 sm:p-9">
              <p className="text-[0.95rem] font-semibold text-folha">Ingresso</p>
              <h3 className="mt-1 text-step-3 text-mata">{DAY_USE.name}</h3>
              <ul aria-label="Incluído no Day Use" className="mt-6 space-y-3">
                {DAY_USE.included.map((item) => (
                  <li key={item} className="flex gap-3">
                    <Check />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div aria-hidden className="ticket-tear" />
            <div className="space-y-4 p-7 sm:p-9">
              <a href={DAY_USE.buyUrl} target="_blank" rel="noopener noreferrer" className={buttonClass('primary', 'w-full')}>
                Comprar ingresso
                <ExternalIcon className="size-4" />
                <span className="sr-only"> (loja oficial do Day Use, abre em nova aba)</span>
              </a>
              <p className="text-[0.9rem] text-tinta-2">{DAY_USE.towelNote}</p>
              <div className="border-t border-tinta/10 pt-4 text-[0.95rem]">
                <p className="text-tinta-2">{DAY_USE.groups}</p>
                <a href={WHATSAPP.groups} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-2 font-semibold text-piscina underline-offset-4 hover:underline">
                  <WhatsAppIcon className="size-4" />
                  Pedir orçamento para grupos
                  <span className="sr-only"> (WhatsApp, abre em nova aba)</span>
                </a>
              </div>
            </div>
          </div>
        </div>
        </div>
      </div>
    </section>
  );
}
