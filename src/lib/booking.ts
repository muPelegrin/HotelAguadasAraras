/**
 * Montagem da URL do motor de reservas oficial (Omnibees, hotel 5501).
 * Parâmetros idênticos aos do widget do site oficial (aguadasararas.com.br/assets/js/main.js).
 * Datas sempre em ISO local `YYYY-MM-DD`, tratadas sem fuso horário.
 */

export const OMNIBEES_BASE = 'https://book.omnibees.com/hotelresults';
export const OMNIBEES_HOTEL_ID = '5501';
export const MAX_CHILD_AGE = 12; // 13+ anos paga como adulto (Políticas do Hotel)

export type BookingQuery = {
  checkIn: string;
  checkOut: string;
  adults: number;
  childrenAges: number[];
  promoCode?: string;
};

const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;

function parts(iso: string): [number, number, number] {
  const m = ISO.exec(iso);
  if (!m) throw new Error(`Data inválida: ${iso}`);
  return [Number(m[1]), Number(m[2]), Number(m[3])];
}

export function toIso(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(iso: string, days: number): string {
  const [y, m, d] = parts(iso);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

export function formatOmnibeesDate(iso: string): string {
  const [y, m, d] = parts(iso);
  return `${String(d).padStart(2, '0')}${String(m).padStart(2, '0')}${y}`;
}

/** Garante uma estada válida: check-in a partir de hoje e ao menos uma noite. */
export function normalizeStay(checkIn: string, checkOut: string, today: string): { checkIn: string; checkOut: string } {
  const validIn = ISO.test(checkIn) && checkIn >= today ? checkIn : today;
  const validOut = ISO.test(checkOut) && checkOut > validIn && checkIn >= today ? checkOut : addDays(validIn, 1);
  return { checkIn: validIn, checkOut: validOut };
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, Math.round(Number.isFinite(n) ? n : min)));

export function buildOmnibeesUrl(q: BookingQuery): string {
  const params = [
    `q=${OMNIBEES_HOTEL_ID}`,
    'NRooms=1',
    `ad=${clamp(q.adults, 1, 20)}`,
    `CheckIn=${formatOmnibeesDate(q.checkIn)}`,
    `CheckOut=${formatOmnibeesDate(q.checkOut)}`,
  ];
  if (q.childrenAges.length > 0) {
    params.push(`ch=${q.childrenAges.length}`);
    params.push(`ag=${q.childrenAges.map((a) => clamp(a, 0, MAX_CHILD_AGE)).join(';')}`);
  }
  const code = q.promoCode?.trim();
  if (code) params.push(`Code=${encodeURIComponent(code)}`);
  return `${OMNIBEES_BASE}?${params.join('&')}`;
}

/** Link genérico do motor (sem datas), usado quando o visitante só quer abrir a página de reservas. */
export const OMNIBEES_HOME = `${OMNIBEES_BASE}?q=${OMNIBEES_HOTEL_ID}`;
