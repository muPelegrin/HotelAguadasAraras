'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { HOTEL, WHATSAPP } from '@/data/hotel';
import { WhatsAppIcon } from './icons';

/** Botão flutuante de WhatsApp com os dois canais oficiais: reservas e eventos. */
export function WhatsAppFab() {
  const [open, setOpen] = useState(false);
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        button.current?.focus();
      }
    };
    const onDown = (e: PointerEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown);
    };
  }, [open]);

  const channels = [
    { href: WHATSAPP.reservations, title: 'Reservas e hospedagem', phone: HOTEL.phones.reservations.display },
    { href: WHATSAPP.events, title: 'Eventos', phone: HOTEL.phones.events.display },
  ];

  return (
    <div ref={root} data-mascot-avoid className="fixed bottom-[calc(0.75rem+env(safe-area-inset-bottom))] right-4 z-[45] md:bottom-6 md:right-6">
      <div
        id={id}
        hidden={!open}
        className="absolute bottom-[calc(100%+0.75rem)] right-0 w-[min(80vw,300px)] origin-bottom-right rounded-[var(--radius-panel)] bg-white p-2 shadow-[var(--shadow-float)] motion-safe:animate-[pop_.35s_var(--ease-water)]"
      >
        <p className="px-3 pb-1 pt-2 text-[0.85rem] text-tinta-2">Com quem você quer falar?</p>
        <ul>
          {channels.map((c) => (
            <li key={c.href}>
              <a
                href={c.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-2xl px-3 py-3 text-tinta transition-colors hover:bg-cal"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#1f8f4e] text-white">
                  <WhatsAppIcon className="size-5" />
                </span>
                <span>
                  <span className="block font-semibold">{c.title}</span>
                  <span className="block text-[0.88rem] text-tinta-2">{c.phone}</span>
                </span>
                <span className="sr-only"> (abre o WhatsApp em nova aba)</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className="group grid size-14 place-items-center rounded-full bg-[#1f8f4e] text-white shadow-[var(--shadow-float)] transition-transform duration-300 ease-[var(--ease-water)] hover:scale-105"
      >
        <WhatsAppIcon className="size-7" />
        <span className="sr-only">Falar no WhatsApp</span>
      </button>
    </div>
  );
}
