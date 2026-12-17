'use client';

import { useEffect, useState } from 'react';
import { activePackages, formatRange, type Package } from '@/data/packages';
import { HOTEL } from '@/data/hotel';
import { BookingTrigger } from '@/components/BookingProvider';
import { ExternalIcon } from '@/components/icons';

/**
 * Faixa com os pacotes vigentes publicados pelo hotel. Calculada no navegador do visitante:
 * o site é estático, e um pacote vencido não pode continuar aparecendo.
 */
export function PackagesBand() {
  const [items, setItems] = useState<Package[]>([]);
  useEffect(() => setItems(activePackages(new Date())), []);
  if (!items.length) return null;

  return (
    <section aria-label="Datas especiais" className="bg-sol text-tinta">
      <div className="shell flex flex-col gap-5 py-6 lg:flex-row lg:items-center lg:justify-between lg:gap-10">
        <ul className="grid gap-4 sm:grid-cols-2 lg:flex lg:gap-12">
          {items.map((p) => (
            <li key={p.id} className="max-w-[44ch]">
              <p className="flex flex-wrap items-baseline gap-x-3">
                <span className="font-display text-[1.45rem] leading-tight">{p.name}</span>
                <span className="font-semibold tabular-nums">{formatRange(p)}</span>
              </p>
              <p className="mt-1 text-[0.95rem] text-tinta/80">{p.highlights.join(', ')}.</p>
            </li>
          ))}
        </ul>
        <div className="flex shrink-0 flex-wrap items-center gap-3">
          <BookingTrigger variant="outline" className="!border-tinta/40" context="Pacotes de Natal e Réveillon: escolha as datas do pacote.">
            Reservar datas
          </BookingTrigger>
          <a
            href={HOTEL.links.packages}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center gap-2 rounded-full px-4 font-semibold underline decoration-tinta/30 underline-offset-4 hover:decoration-tinta"
          >
            Detalhes dos pacotes
            <ExternalIcon className="size-4" />
            <span className="sr-only"> (site oficial, abre em nova aba)</span>
          </a>
        </div>
      </div>
    </section>
  );
}
