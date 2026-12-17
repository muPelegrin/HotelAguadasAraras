'use client';

import { useEffect, useState } from 'react';
import { HOTEL } from '@/data/hotel';
import { BookingTrigger } from './BookingProvider';
import { buttonClass } from './Button';

/** Barra inferior no celular: reserva e Day Use sempre ao alcance do polegar depois do hero. */
export function MobileBookBar() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > window.innerHeight * 0.75);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return (
    <div
      data-mascot-avoid
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-tinta/10 bg-cal/95 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur-md transition-transform duration-500 ease-[var(--ease-water)] md:hidden ${
        visible ? 'translate-y-0' : 'translate-y-full'
      }`}
      aria-hidden={!visible}
      inert={!visible}
    >
      <div className="grid grid-cols-[1fr_1fr_3.5rem] gap-2.5">
        <BookingTrigger className="!min-h-12 !px-4">Reservar</BookingTrigger>
        <a href={HOTEL.links.dayUse} target="_blank" rel="noopener noreferrer" className={buttonClass('outline', '!min-h-12 !px-4')}>
          Day Use<span className="sr-only"> (abre a loja oficial em nova aba)</span>
        </a>
        <span aria-hidden />
      </div>
    </div>
  );
}
