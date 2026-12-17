'use client';

import { useId, useState } from 'react';
import { HOTEL } from '@/data/hotel';
import { Dialog } from './Dialog';
import { CloseIcon, ExternalIcon } from './icons';

const SECTIONS: { title: string; items: string[] }[] = [
  {
    title: 'Entrada e saída',
    items: [
      'Check-in a partir das 14h.',
      'Check-out até as 12h, com 10 minutos de tolerância. Depois disso, é cobrada meia diária.',
      'Entrada antecipada e saída tardia dependem de disponibilidade; consulte a Central de Reservas.',
    ],
  },
  {
    title: 'Crianças',
    items: [
      'De 0 a 2 anos: cortesia.',
      'Primeira criança de 3 a 12 anos: cortesia. Demais crianças de 3 a 12 anos: tarifa especial.',
      'A partir de 13 anos: tarifa de adulto.',
      'Menores só se hospedam acompanhados dos pais ou com autorização com firma reconhecida (ECA), apresentando documentos originais com foto.',
    ],
  },
  {
    title: 'Convivência',
    items: [
      'Piscinas das 10h às 22h. Toalhas na recepção para hóspedes (não incluídas no Day Use).',
      'Sauna e ofurôs mediante disponibilidade e agendamento prévio na recepção.',
      'Silêncio das 22h às 7h. Proibido fumar nos apartamentos e áreas sociais fechadas.',
      'Não é permitido consumir nas áreas sociais alimentos e bebidas trazidos de fora (taxa rolha).',
    ],
  },
  {
    title: 'Cancelamento',
    items: [
      'Mais de 30 dias antes do check-in: reembolso integral, descontadas taxas bancárias.',
      'Entre 30 e 7 dias: o valor pode virar crédito por até 6 meses.',
      'Entre 7 dias e 48 horas: multa de 20% do valor total; o saldo pode virar crédito.',
      'Menos de 48 horas ou não comparecimento: cobrança da primeira diária.',
      'Feriados e datas especiais têm regras próprias.',
    ],
  },
];

/** Resumo das Políticas do Hotel publicadas no site oficial, com link para o texto completo (que prevalece). */
export function PoliciesButton({ className = '' }: { className?: string }) {
  const [open, setOpen] = useState(false);
  // O botão aparece mais de uma vez na página (contato e rodapé): cada diálogo precisa de um id próprio.
  const titleId = useId();
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className}>
        Políticas do hotel
      </button>
      <Dialog open={open} onClose={() => setOpen(false)} labelledBy={titleId}>
        <div className="relative p-6 sm:p-9">
          <button type="button" onClick={() => setOpen(false)} className="absolute right-4 top-4 grid size-11 place-items-center rounded-full text-tinta-2 hover:bg-cal-2">
            <CloseIcon className="size-5" />
            <span className="sr-only">Fechar</span>
          </button>
          <h2 id={titleId} className="pr-12 text-step-3 text-mata">
            Políticas do hotel
          </h2>
          <p className="mt-2 text-[0.95rem] text-tinta-2">Resumo das regras publicadas pelo hotel. O texto completo prevalece.</p>
          <div className="mt-6 space-y-6">
            {SECTIONS.map((s) => (
              <section key={s.title}>
                <h3 className="font-sans text-[1rem] font-semibold text-mata">{s.title}</h3>
                <ul className="mt-2 space-y-1.5 text-[0.95rem] text-tinta">
                  {s.items.map((i) => (
                    <li key={i} className="flex gap-2.5">
                      <span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-piscina" />
                      {i}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
          <a
            href={HOTEL.links.policies}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 inline-flex items-center gap-2 font-semibold text-piscina underline underline-offset-4"
          >
            Ler a política completa no site oficial
            <ExternalIcon className="size-4" />
            <span className="sr-only"> (abre em nova aba)</span>
          </a>
        </div>
      </Dialog>
    </>
  );
}
