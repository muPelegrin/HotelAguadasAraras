'use client';

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

let registered = false;

export function getGsap() {
  if (!registered && typeof window !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
    gsap.defaults({ ease: 'expo.out', duration: 1 });
    registered = true;
  }
  return { gsap, ScrollTrigger };
}

/** Curva "água assentando" do design system, equivalente a cubic-bezier(.22,1,.36,1). */
export const EASE_WATER = 'expo.out';
