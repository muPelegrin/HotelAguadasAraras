import { describe, expect, it } from 'vitest';
import { clipFor, depthTravel } from '@/motion/motion-config';
import { proximity } from '@/motion/gallery-scroll';

describe('depth layers', () => {
  it('keeps the reading plane still and moves near layers faster', () => {
    expect(depthTravel(1)).toEqual({ from: 0, to: 0 });
    expect(depthTravel(1.5, 20)).toEqual({ from: 5, to: -5 });
    expect(depthTravel(0.5, 20)).toEqual({ from: -5, to: 5 });
  });
});

describe('clip shapes', () => {
  it('opens every clip shape completely at progress 1', () => {
    for (const s of ['up', 'down', 'left', 'right'] as const) expect(clipFor(s, 1)).toBe('inset(0% 0% 0% 0%)');
    expect(clipFor('up', 0)).toBe('inset(100% 0% 0% 0%)');
    expect(clipFor('left', 0.25)).toBe('inset(0% 0% 0% 75%)');
    expect(clipFor('circle', 0, { x: 30, y: 60 })).toBe('circle(0% at 30% 60%)');
    expect(clipFor('window', 1)).toBe('inset(4% 3% 9% 3% round 28px)');
  });

  it('clamps progress outside 0..1', () => {
    expect(clipFor('down', 2)).toBe('inset(0% 0% 0% 0%)');
    expect(clipFor('down', -1)).toBe('inset(0% 0% 100% 0%)');
  });
});


describe('timeline proximity', () => {
  it('is 1 at the center and fades linearly to 0 at the span', () => {
    expect(proximity(500, 500, 400)).toBe(1);
    expect(proximity(500, 900, 400)).toBe(0);
    expect(proximity(500, 700, 400)).toBe(0.5);
    expect(proximity(500, 2000, 400)).toBe(0);
  });
});
