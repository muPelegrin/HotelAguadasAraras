import { describe, expect, it } from 'vitest';
import { buildWhatsAppUrl, eventQuoteMessage } from '@/lib/whatsapp';

describe('buildWhatsAppUrl', () => {
  it('builds a wa.me link with an encoded message', () => {
    expect(buildWhatsAppUrl('5518997765107', 'Olá')).toBe('https://wa.me/5518997765107?text=Ol%C3%A1');
  });

  it('omits the text parameter without a message', () => {
    expect(buildWhatsAppUrl('5518997012121')).toBe('https://wa.me/5518997012121');
  });
});

describe('eventQuoteMessage', () => {
  it('includes every filled field and skips empty ones', () => {
    const msg = eventQuoteMessage({
      name: 'Ana Souza',
      eventType: 'Casamento / Bodas',
      space: 'Sala Copaíba',
      date: '2027-05-20',
      guests: '120',
      details: '',
    });
    expect(msg).toContain('Ana Souza');
    expect(msg).toContain('Casamento / Bodas');
    expect(msg).toContain('Sala Copaíba');
    expect(msg).toContain('20/05/2027');
    expect(msg).toContain('120');
    expect(msg).not.toContain('Detalhes');
  });

  it('says the space is undecided when none was chosen', () => {
    const msg = eventQuoteMessage({ name: 'Ana', eventType: 'Evento corporativo / Convenção', space: '', date: '', guests: '', details: '' });
    expect(msg).toContain('ainda não definido');
  });
});
