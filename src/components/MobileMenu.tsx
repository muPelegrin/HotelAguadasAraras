'use client';

import { NAV } from '@/data/nav';
import { HOTEL, WHATSAPP } from '@/data/hotel';
import { Dialog } from './Dialog';
import { BookingTrigger } from './BookingProvider';
import { CloseIcon, InstagramIcon, PhoneIcon, WhatsAppIcon } from './icons';

export function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Dialog open={open} onClose={onClose} label="Menu" variant="full" className="on-dark">
      <div className="flex min-h-full flex-col bg-mata text-cal">
        <div className="shell flex h-[var(--header-h)] items-center justify-between">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/logo-branca.webp" alt="Hotel Água das Araras" width={600} height={221} className="h-auto w-[132px]" />
          <button type="button" onClick={onClose} className="grid size-11 place-items-center rounded-full hover:bg-white/10">
            <CloseIcon className="size-6" />
            <span className="sr-only">Fechar menu</span>
          </button>
        </div>
        <nav aria-label="Seções" className="shell flex-1 pt-6">
          <ul className="menu-list space-y-1">
            {NAV.map((item, i) => (
              <li key={item.href} style={{ '--i': i } as React.CSSProperties}>
                <a
                  href={item.href}
                  onClick={onClose}
                  className="flex items-baseline justify-between border-b border-white/10 py-3.5 font-display text-[clamp(1.9rem,7vw,2.6rem)] leading-none text-cal transition-colors hover:text-sol"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="shell space-y-5 pb-10 pt-8">
          <BookingTrigger className="w-full">Reservar hospedagem</BookingTrigger>
          <div className="flex flex-wrap gap-x-6 gap-y-3 text-[0.98rem] text-cal/85">
            <a href={WHATSAPP.reservations} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-sol">
              <WhatsAppIcon className="size-5" /> {HOTEL.phones.reservations.display}
              <span className="sr-only"> (WhatsApp, abre em nova aba)</span>
            </a>
            <a href={`tel:${HOTEL.phones.reception.tel}`} className="inline-flex items-center gap-2 hover:text-sol">
              <PhoneIcon className="size-5" /> {HOTEL.phones.reception.display}
            </a>
            <a href={HOTEL.social.instagram} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-sol">
              <InstagramIcon className="size-5" /> @aguadasararas
              <span className="sr-only"> (Instagram, abre em nova aba)</span>
            </a>
          </div>
        </div>
      </div>
    </Dialog>
  );
}
