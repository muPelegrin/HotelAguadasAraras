'use client';

import { useRef } from 'react';
import { Picture } from '@/components/Picture';
import { BookingTrigger } from '@/components/BookingProvider';
import { ButtonLink } from '@/components/Button';
import { WhatsAppIcon } from '@/components/icons';
import { WHATSAPP } from '@/data/hotel';
import { useGsap } from '@/hooks/useGsap';
import { layerParallax } from '@/motion/parallax-controller';

/**
 * Luzes da piscina ao entardecer: 14 pontos com posição, tamanho e ritmo fixos (sequência pseudoaleatória
 * com semente), para o resultado ser o mesmo no servidor e no navegador.
 */
const LIGHTS = Array.from({ length: 14 }, (_, i) => {
  const r = (k: number) => ((Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1;
  return { x: 4 + r(1) * 92, y: 30 + r(2) * 62, size: 5 + r(3) * 11, dur: 9 + r(4) * 7, delay: -r(5) * 12 };
});

export function FinalCta() {
  const root = useRef<HTMLElement>(null);
  const photo = useRef<HTMLDivElement>(null);

  // Último plano de profundidade: a foto assenta, o título flutua à frente e as luzes derivam devagar.
  useGsap(root, (tools) => {
    const { gsap } = tools;
    gsap.fromTo(photo.current, { scale: 1.18 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom bottom', scrub: true } });
    layerParallax(tools, root.current!);
  });

  return (
    <section ref={root} data-station="final" aria-labelledby="final-title" className="on-dark relative isolate overflow-hidden bg-noite text-white">
      <div ref={photo} className="absolute inset-0 -z-10 will-change-transform">
        <Picture slug="piscina-crepusculo-1854" alt="O hotel e as árvores em silhueta, refletidos na piscina ao entardecer" sizes="100vw" className="absolute inset-0" imgClassName="h-full w-full object-cover object-[30%_40%]" />
      </div>
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgb(11_26_58/0.35),rgb(11_26_58/0.8))]" />
      <div aria-hidden="true" className="final-lights pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        {LIGHTS.map((l, i) => (
          <span
            key={i}
            style={{ left: `${l.x}%`, top: `${l.y}%`, width: l.size, height: l.size, animationDuration: `${l.dur}s`, animationDelay: `${l.delay}s` } as React.CSSProperties}
          />
        ))}
      </div>
      <div className="shell flex min-h-[90svh] flex-col items-center justify-center py-28 text-center">
        <h2 id="final-title" data-depth="1.35" className="max-w-[18ch] text-step-5 leading-[0.98]">
          Momentos especiais começam com a escolha do lugar certo.
        </h2>
        <div className="mt-12 flex flex-wrap justify-center gap-3">
          <BookingTrigger>Reservar hospedagem</BookingTrigger>
          <ButtonLink href="#day-use" variant="light">
            Conhecer o Day Use
          </ButtonLink>
          <ButtonLink href={WHATSAPP.reservations} variant="ghost" external>
            <WhatsAppIcon className="size-5" />
            Falar com a equipe
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
