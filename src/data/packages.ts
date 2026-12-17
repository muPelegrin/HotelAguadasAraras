/**
 * Fonte: aguadasararas.com.br/pacotes (pacotes vigentes em 17/12/2026).
 * Cada pacote some sozinho depois do último dia, no relógio do visitante (horário de Brasília).
 */
export type Package = { id: string; name: string; start: string; end: string; highlights: string[] };

export const PACKAGES: Package[] = [
  {
    id: 'natal-2026',
    name: 'Pacote de Natal',
    start: '2026-12-23',
    end: '2026-12-27',
    highlights: ['Ceia de Natal', 'Chegada do Papai Noel', 'Recreação especial'],
  },
  {
    id: 'reveillon-2026',
    name: 'Réveillon',
    start: '2026-12-30',
    end: '2027-01-03',
    highlights: ['Ceia especial de Ano Novo', 'Queima de fogos na virada', 'Música ao vivo'],
  },
];

/** Data de hoje (YYYY-MM-DD) no fuso de Brasília. */
export function brasiliaToday(now: Date): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

export function activePackages(now: Date): Package[] {
  const today = brasiliaToday(now);
  return PACKAGES.filter((p) => p.end >= today);
}

export function formatRange(p: Package): string {
  const f = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
  return `${f(p.start)} a ${f(p.end)}`;
}
