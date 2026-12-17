export function buildWhatsAppUrl(phone: string, message?: string): string {
  const base = `https://wa.me/${phone}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export type EventQuoteInput = {
  name: string;
  eventType: string;
  space: string;
  date: string; // YYYY-MM-DD ou vazio
  guests: string;
  details: string;
};

function brDate(iso: string): string {
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

export function eventQuoteMessage(input: EventQuoteInput): string {
  const lines = [
    'Olá! Gostaria de solicitar um orçamento de evento no Hotel Água das Araras.',
    '',
    `Nome: ${input.name.trim()}`,
    `Tipo de evento: ${input.eventType}`,
    `Espaço de interesse: ${input.space || 'ainda não definido'}`,
  ];
  if (input.date) lines.push(`Data estimada: ${brDate(input.date)}`);
  if (input.guests.trim()) lines.push(`Número de convidados: ${input.guests.trim()}`);
  if (input.details.trim()) lines.push(`Detalhes: ${input.details.trim()}`);
  return lines.join('\n');
}
