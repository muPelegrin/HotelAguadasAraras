import { describe, expect, it } from 'vitest';
import { buildOmnibeesUrl, normalizeStay, addDays, formatOmnibeesDate } from '@/lib/booking';

describe('formatOmnibeesDate', () => {
  it('converts ISO date to DDMMYYYY', () => {
    expect(formatOmnibeesDate('2027-01-05')).toBe('05012027');
  });
});

describe('addDays', () => {
  it('crosses month and year boundaries without timezone drift', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2027-02-28', 1)).toBe('2027-03-01');
  });
});

describe('buildOmnibeesUrl', () => {
  it('builds the official engine URL for adults only', () => {
    expect(
      buildOmnibeesUrl({ checkIn: '2027-01-10', checkOut: '2027-01-12', adults: 2, childrenAges: [] }),
    ).toBe('https://book.omnibees.com/hotelresults?q=5501&NRooms=1&ad=2&CheckIn=10012027&CheckOut=12012027');
  });

  it('adds children count, their ages and an encoded promo code', () => {
    const url = buildOmnibeesUrl({
      checkIn: '2027-01-10',
      checkOut: '2027-01-12',
      adults: 2,
      childrenAges: [5, 0],
      promoCode: 'VERAO 10',
    });
    expect(url.endsWith('&ch=2&ag=5;0&Code=VERAO%2010')).toBe(true);
  });

  it('ignores a blank promo code', () => {
    const url = buildOmnibeesUrl({ checkIn: '2027-01-10', checkOut: '2027-01-11', adults: 1, childrenAges: [], promoCode: '   ' });
    expect(url).not.toContain('Code=');
  });

  it('clamps adults to at least 1 and child ages to 0..12', () => {
    const url = buildOmnibeesUrl({ checkIn: '2027-01-10', checkOut: '2027-01-11', adults: 0, childrenAges: [15, -2] });
    expect(url).toContain('ad=1');
    expect(url).toContain('ag=12;0');
  });
});

describe('normalizeStay', () => {
  it('moves a same-day checkout to the next day', () => {
    expect(normalizeStay('2026-12-20', '2026-12-20', '2026-12-17')).toEqual({ checkIn: '2026-12-20', checkOut: '2026-12-21' });
  });

  it('moves a past check-in to today and keeps one night', () => {
    expect(normalizeStay('2026-12-01', '2026-12-03', '2026-12-17')).toEqual({ checkIn: '2026-12-17', checkOut: '2026-12-18' });
  });

  it('fixes a checkout before the check-in', () => {
    expect(normalizeStay('2026-12-22', '2026-12-19', '2026-12-17')).toEqual({ checkIn: '2026-12-22', checkOut: '2026-12-23' });
  });

  it('keeps a valid stay untouched', () => {
    expect(normalizeStay('2026-12-23', '2026-12-27', '2026-12-17')).toEqual({ checkIn: '2026-12-23', checkOut: '2026-12-27' });
  });

  it('treats empty fields as today and tomorrow', () => {
    expect(normalizeStay('', '', '2026-12-17')).toEqual({ checkIn: '2026-12-17', checkOut: '2026-12-18' });
  });
});
