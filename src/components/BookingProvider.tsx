'use client';

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { Dialog } from './Dialog';
import { BookingForm } from './BookingForm';
import { buttonClass, type ButtonVariant } from './Button';
import { CloseIcon, WhatsAppIcon } from './icons';
import { HOTEL, WHATSAPP } from '@/data/hotel';

type OpenOptions = { adults?: number; context?: string };
type Ctx = { openBooking: (opts?: OpenOptions) => void };

const BookingContext = createContext<Ctx | null>(null);

export function useBooking(): Ctx {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error('useBooking fora do BookingProvider');
  return ctx;
}

export function BookingProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ open: boolean; key: number; opts: OpenOptions }>({ open: false, key: 0, opts: {} });
  const openBooking = useCallback((opts: OpenOptions = {}) => setState((s) => ({ open: true, key: s.key + 1, opts })), []);
  const close = useCallback(() => setState((s) => ({ ...s, open: false })), []);
  const value = useMemo(() => ({ openBooking }), [openBooking]);

  return (
    <BookingContext.Provider value={value}>
      {children}
      <Dialog open={state.open} onClose={close} labelledBy="booking-title" variant="center">
        <div className="relative p-6 sm:p-9">
          <button
            type="button"
            onClick={close}
            className="absolute right-4 top-4 grid size-11 place-items-center rounded-full text-tinta-2 transition-colors hover:bg-cal-2 hover:text-tinta"
          >
            <CloseIcon className="size-5" />
            <span className="sr-only">Fechar</span>
          </button>
          <h2 id="booking-title" className="pr-12 text-[var(--text-step-3)]">
            Reservar hospedagem
          </h2>
          {state.opts.context ? <p className="mt-2 text-tinta-2">{state.opts.context}</p> : null}
          <p className="mt-2 text-[0.95rem] text-tinta-2">
            Check-in a partir das 14h e check-out até as 12h. Crianças até 12 anos; a partir de 13, como adulto.
          </p>
          <div className="mt-7">
            {state.open ? <BookingForm key={state.key} layout="dialog" initialAdults={state.opts.adults} onSubmitted={close} /> : null}
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-tinta/10 pt-5 text-[0.95rem]">
            <span className="text-tinta-2">Prefere falar com a Central de Reservas?</span>
            <a href={WHATSAPP.reservations} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 font-semibold text-piscina underline-offset-4 hover:underline">
              <WhatsAppIcon className="size-4" />
              {HOTEL.phones.reservations.display}
              <span className="sr-only"> (WhatsApp, abre em nova aba)</span>
            </a>
          </div>
        </div>
      </Dialog>
    </BookingContext.Provider>
  );
}

type TriggerProps = {
  children: ReactNode;
  variant?: ButtonVariant;
  className?: string;
  adults?: number;
  context?: string;
  plain?: boolean;
};

/** Botão que abre o diálogo de reserva (pode ser usado dentro de componentes de servidor). */
export function BookingTrigger({ children, variant = 'primary', className = '', adults, context, plain }: TriggerProps) {
  const { openBooking } = useBooking();
  return (
    <button type="button" onClick={() => openBooking({ adults, context })} className={plain ? className : buttonClass(variant, className)}>
      {children}
    </button>
  );
}
