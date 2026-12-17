'use client';

import { forwardRef, useId, useImperativeHandle, useRef, useState, type FormEvent } from 'react';
import { useHydrated } from '@/hooks/useMotionPrefs';
import { toIso } from '@/lib/booking';
import { EVENT_SPACES, EVENT_TYPES } from '@/data/events';
import { HOTEL } from '@/data/hotel';
import { buildWhatsAppUrl, eventQuoteMessage } from '@/lib/whatsapp';
import { buttonClass } from './Button';
import { PhoneIcon, WhatsAppIcon } from './icons';

export type EventQuoteHandle = { preselect: (space: string) => void };

const field =
  'w-full min-h-12 rounded-xl border border-white/15 bg-white/[0.06] px-3.5 text-[1rem] text-white placeholder:text-white/45 outline-none transition-colors focus-visible:border-sol focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sol [&>option]:text-tinta';
const label = 'mb-1.5 block text-[0.88rem] font-medium text-white/80';

/**
 * Pedido de orçamento: monta a mensagem e abre o WhatsApp oficial de eventos.
 * Nada é enviado pelo site — o botão diz exatamente o que acontece.
 */
export const EventQuoteForm = forwardRef<EventQuoteHandle>(function EventQuoteForm(_, ref) {
  const id = useId();
  const nameRef = useRef<HTMLInputElement>(null);
  const [space, setSpace] = useState('');
  // Data mínima pelo relógio do visitante (o HTML é gerado no build).
  const today = useHydrated() ? toIso(new Date()) : '';

  useImperativeHandle(ref, () => ({
    preselect(s: string) {
      setSpace(s);
      nameRef.current?.focus({ preventScroll: true });
    },
  }));

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const message = eventQuoteMessage({
      name: String(data.get('name') ?? ''),
      eventType: String(data.get('eventType') ?? ''),
      space,
      date: String(data.get('date') ?? ''),
      guests: String(data.get('guests') ?? ''),
      details: String(data.get('details') ?? ''),
    });
    window.open(buildWhatsAppUrl(HOTEL.phones.events.wa, message), '_blank', 'noopener');
  };

  return (
    <form aria-label="Orçamento de evento" onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <label htmlFor={`${id}-name`} className={label}>
          Nome completo
        </label>
        <input ref={nameRef} id={`${id}-name`} name="name" required autoComplete="name" className={field} />
      </div>
      <div>
        <label htmlFor={`${id}-type`} className={label}>
          Tipo de evento
        </label>
        <select id={`${id}-type`} name="eventType" required defaultValue="" className={field}>
          <option value="" disabled>
            Selecione
          </option>
          {EVENT_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor={`${id}-space`} className={label}>
          Espaço de interesse
        </label>
        <select id={`${id}-space`} value={space} onChange={(e) => setSpace(e.target.value)} className={field}>
          <option value="">Ainda não sei</option>
          {EVENT_SPACES.map((s) => (
            <option key={s.id} value={s.name}>
              {s.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor={`${id}-date`} className={label}>
          Data estimada
        </label>
        <input id={`${id}-date`} name="date" type="date" min={today || undefined} className={`${field} [color-scheme:dark]`} />
      </div>
      <div>
        <label htmlFor={`${id}-guests`} className={label}>
          Número de convidados
        </label>
        <input id={`${id}-guests`} name="guests" type="number" min={1} inputMode="numeric" className={field} />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor={`${id}-details`} className={label}>
          Detalhes (opcional)
        </label>
        <textarea id={`${id}-details`} name="details" rows={3} className={`${field} py-3`} />
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 sm:col-span-2">
        <button type="submit" className={buttonClass('primary')}>
          <WhatsAppIcon className="size-5" />
          Enviar pelo WhatsApp
        </button>
        <a href={`tel:${HOTEL.phones.events.tel}`} className="inline-flex items-center gap-2 text-white/85 underline-offset-4 hover:text-sol hover:underline">
          <PhoneIcon className="size-5" />
          Ligar para {HOTEL.phones.events.display}
        </a>
      </div>
      <p className="text-[0.88rem] text-white/65 sm:col-span-2">
        A mensagem abre pronta no WhatsApp da equipe de eventos, {HOTEL.phones.events.display}. Você revisa e envia.
      </p>
    </form>
  );
});
