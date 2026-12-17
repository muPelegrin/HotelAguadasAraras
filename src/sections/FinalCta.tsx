'use client';

import { useRef } from 'react';
import { Picture } from '@/components/Picture';
import { BookingTrigger } from '@/components/BookingProvider';
import { ButtonLink } from '@/components/Button';
import { WhatsAppIcon } from '@/components/icons';
import { WHATSAPP } from '@/data/hotel';
import { useGsap } from '@/hooks/useGsap';

export function FinalCta() {
  const root = useRef<HTMLElement>(null);
  const photo = useRef<HTMLDivElement>(null);

  useGsap(root, ({ gsap }) => {
    gsap.fromTo(photo.current, { scale: 1.18 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom bottom', scrub: true } });
  });

  return (
    <section ref={root} aria-labelledby="final-title" className="on-dark relative isolate overflow-hidden bg-noite text-white">
      <div ref={photo} className="absolute inset-0 -z-10 will-change-transform">
        <Picture slug="piscina-crepusculo-1854" alt="O hotel e as árvores em silhueta, refletidos na piscina ao entardecer" sizes="100vw" className="absolute inset-0" imgClassName="h-full w-full object-cover object-[30%_40%]" />
      </div>
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgb(11_26_58/0.35),rgb(11_26_58/0.8))]" />
      <div className="shell flex min-h-[90svh] flex-col items-center justify-center py-28 text-center">
        <h2 id="final-title" className="max-w-[18ch] text-step-5 leading-[0.98]">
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
