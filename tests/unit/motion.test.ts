import { describe, expect, it } from 'vitest';
import { isLiteEnvironment } from '@/hooks/useMotionPrefs';

type Env = { reduced?: boolean; saveData?: boolean; effectiveType?: string; deviceMemory?: number; hardwareConcurrency?: number };

function fakeWindow({ reduced = false, saveData, effectiveType, deviceMemory, hardwareConcurrency = 8 }: Env = {}) {
  return {
    matchMedia: (q: string) => ({ matches: q.includes('reduce') && reduced }),
    navigator: { connection: saveData === undefined && !effectiveType ? undefined : { saveData, effectiveType }, deviceMemory, hardwareConcurrency },
  } as unknown as Window;
}

describe('lite environment (no video, no WebGL)', () => {
  it('is off on a capable device with a good connection', () => {
    expect(isLiteEnvironment(fakeWindow())).toBe(false);
    expect(isLiteEnvironment(fakeWindow({ effectiveType: '4g', deviceMemory: 8 }))).toBe(false);
  });

  it('turns on for reduced motion, data saver, 2G/3G and modest devices', () => {
    expect(isLiteEnvironment(fakeWindow({ reduced: true }))).toBe(true);
    expect(isLiteEnvironment(fakeWindow({ saveData: true, effectiveType: '4g' }))).toBe(true);
    for (const effectiveType of ['slow-2g', '2g', '3g']) expect(isLiteEnvironment(fakeWindow({ effectiveType }))).toBe(true);
    expect(isLiteEnvironment(fakeWindow({ deviceMemory: 2 }))).toBe(true);
    expect(isLiteEnvironment(fakeWindow({ hardwareConcurrency: 2 }))).toBe(true);
  });

  it('works as a standalone script, so the HTML can use it before the bundles load', () => {
    const standalone = new Function('w', `return (${isLiteEnvironment.toString()})(w);`) as (w: Window) => boolean;
    expect(standalone(fakeWindow({ saveData: true }))).toBe(true);
    expect(standalone(fakeWindow())).toBe(false);
  });
});
