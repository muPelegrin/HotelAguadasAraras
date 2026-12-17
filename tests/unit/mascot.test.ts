import { describe, expect, it } from 'vitest';
import { poseFor } from '@/mascot/mascot-states';
import { lookAngles } from '@/mascot/mascot-cursor-tracking';
import { STATIONS } from '@/mascot/mascot-scroll-states';
import { damp, MascotController } from '@/mascot/mascot-controller';

const vp = { w: 1440, h: 900 };

describe('mascot poses', () => {
  it('never shows more than 55% of the bird', () => {
    for (const s of STATIONS) for (const st of ['peek', 'reveal', 'reaction'] as const) expect(poseFor(st, s, vp).visible).toBeLessThanOrEqual(0.55);
  });

  it('hides completely when hidden or retreating', () => {
    expect(poseFor('hidden', STATIONS[0], vp).visible).toBe(0);
    expect(poseFor('retreat', STATIONS[0], vp).visible).toBe(0);
  });

  it('peeks less than it reveals', () => {
    for (const s of STATIONS) expect(poseFor('peek', s, vp).visible).toBeLessThan(poseFor('reveal', s, vp).visible);
  });
});

describe('gaze', () => {
  it('limits the gaze to small angles', () => {
    const a = lookAngles({ x: -5000, y: 5000 }, { x: 1300, y: 300 });
    expect(Math.abs(a.yaw)).toBeLessThanOrEqual(0.24);
    expect(Math.abs(a.pitch)).toBeLessThanOrEqual(0.14);
  });

  it('looks toward the cursor: left and down give negative yaw and positive pitch', () => {
    const a = lookAngles({ x: 400, y: 800 }, { x: 1300, y: 300 });
    expect(a.yaw).toBeLessThan(0);
    expect(a.pitch).toBeGreaterThan(0);
  });

  it('rests when the cursor is on the eye', () => {
    expect(lookAngles({ x: 1300, y: 300 }, { x: 1300, y: 300 })).toEqual({ yaw: 0, pitch: 0 });
  });
});

describe('stations', () => {
  it('only hero and final appear on phones', () => {
    expect(STATIONS.filter((s) => s.mobile).map((s) => s.id)).toEqual(['hero', 'final']);
  });

  it('on phones the hero and final stations sit higher, over the photo, clear of the text', () => {
    const phone = { w: 390, h: 844 };
    for (const id of ['hero', 'final'] as const) {
      const s = STATIONS.find((x) => x.id === id)!;
      expect(poseFor('reveal', s, phone).y).toBeLessThan(0.3);
      expect(poseFor('reveal', s, vp).y).toBe(s.y);
    }
  });

  it('every station has an anchor and stays in the upper two thirds', () => {
    for (const s of STATIONS) {
      expect(s.anchor.length).toBeGreaterThan(0);
      expect(s.y).toBeGreaterThan(0.15);
      expect(s.y).toBeLessThan(0.67);
    }
  });
});

describe('controller', () => {
  it('damps toward the target without overshoot', () => {
    expect(damp(0, 1, 8, 1 / 60)).toBeGreaterThan(0);
    expect(damp(0, 1, 8, 1 / 60)).toBeLessThan(1);
    expect(damp(0, 1, 8, 10)).toBeCloseTo(1, 3);
  });

  it('moves the pose toward the station state over time', () => {
    const c = new MascotController({ w: 1440, h: 900 });
    c.setStation('hero');
    c.setState('reveal');
    for (let i = 0; i < 240; i++) c.tick(1 / 60);
    expect(c.pose.visible).toBeCloseTo(poseFor('reveal', STATIONS[0], vp).visible, 2);
    c.setState('retreat');
    for (let i = 0; i < 240; i++) c.tick(1 / 60);
    expect(c.pose.visible).toBeCloseTo(0, 2);
  });

  it('knows when it has settled, so the frame loop can sleep', () => {
    const c = new MascotController({ w: 1440, h: 900 });
    c.setStation('hero');
    c.setState('reveal');
    expect(c.settled()).toBe(false);
    for (let i = 0; i < 400; i++) c.tick(1 / 60);
    expect(c.settled()).toBe(true);
  });

  it('tells when the next blink starts, so the loop can wake for it', () => {
    const c = new MascotController({ w: 1440, h: 900 });
    const next = c.nextBlinkAfter(1);
    expect(next).toBeGreaterThan(1);
    expect(c.blinkAt(next + 0.08)).toBeGreaterThan(0.5);
    expect(c.blinkAt((1 + next) / 2)).toBe(0);
  });

  it('blinks briefly and deterministically', () => {
    const c = new MascotController({ w: 1440, h: 900 });
    const samples = Array.from({ length: 600 }, (_, i) => c.blinkAt(i / 60));
    expect(Math.max(...samples)).toBeGreaterThan(0.9);
    expect(samples.filter((v) => v > 0.5).length).toBeLessThan(60);
    expect(new MascotController({ w: 1440, h: 900 }).blinkAt(3.3)).toBe(c.blinkAt(3.3));
  });
});
