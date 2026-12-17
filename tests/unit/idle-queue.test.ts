import { describe, expect, it, vi } from 'vitest';
import { createIdleQueue } from '@/hooks/idle-queue';

/** Simula requestIdleCallback com um orçamento fixo por período ocioso. */
function fakeIdle(budgetMs: number) {
  const pending: ((d: { didTimeout: boolean; timeRemaining: () => number }) => void)[] = [];
  let now = 0;
  const clock = () => now;
  const request = (cb: (d: { didTimeout: boolean; timeRemaining: () => number }) => void) => {
    pending.push(cb);
    return pending.length;
  };
  const flushOnePeriod = () => {
    const cb = pending.shift();
    if (!cb) return false;
    const start = now;
    cb({ didTimeout: false, timeRemaining: () => Math.max(0, budgetMs - (now - start)) });
    return true;
  };
  return { request, clock, advance: (ms: number) => (now += ms), flushOnePeriod, pending };
}

describe('idle mount queue', () => {
  it('runs setups in order, one idle period at a time when each fills the budget', () => {
    const idle = fakeIdle(50);
    const q = createIdleQueue(idle.request);
    const ran: string[] = [];
    for (const name of ['hero', 'about', 'leisure']) q.add(() => { ran.push(name); idle.advance(45); });
    idle.flushOnePeriod();
    expect(ran).toEqual(['hero']);
    idle.flushOnePeriod();
    expect(ran).toEqual(['hero', 'about']);
    idle.flushOnePeriod();
    expect(ran).toEqual(['hero', 'about', 'leisure']);
  });

  it('packs several cheap setups into one idle period', () => {
    const idle = fakeIdle(50);
    const q = createIdleQueue(idle.request);
    const ran: number[] = [];
    for (let i = 0; i < 4; i++) q.add(() => { ran.push(i); idle.advance(5); });
    idle.flushOnePeriod();
    expect(ran).toEqual([0, 1, 2, 3]);
  });

  it('drops a setup whose component unmounted before it ran', () => {
    const idle = fakeIdle(50);
    const q = createIdleQueue(idle.request);
    const fn = vi.fn();
    const cancel = q.add(fn);
    cancel();
    while (idle.flushOnePeriod());
    expect(fn).not.toHaveBeenCalled();
  });
});
