'use client';

import { useEffect, useRef, useState } from 'react';
import { Picture, mediaSrc } from '@/components/Picture';
import { LEISURE, OFUROS, POOL } from '@/data/leisure';
import { useGsap } from '@/hooks/useGsap';
import { useMotionPrefs } from '@/hooks/useMotionPrefs';
import { revealMasks } from '@/animations/reveal';
import { canUseWebGL } from '@/three/support';
import type { PoolRipples } from '@/three/poolRipples';

const POOL_SLUG = 'piscina-drone';

function PoolStage() {
  const stage = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const ofuro = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const prefs = useMotionPrefs();
  const [near, setNear] = useState(false);
  const [failed3d, setFailed3d] = useState(false);
  const capable = prefs.ready && !prefs.lite && !failed3d && canUseWebGL();
  const use3d = capable && near;
  const [ready, setReady] = useState(false);
  const touch = prefs.ready && window.matchMedia('(pointer: coarse)').matches;

  useEffect(() => {
    if (!capable) return;
    // Só carrega o 3D quando a piscina está chegando à tela.
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: '400px 0px' },
    );
    if (stage.current) io.observe(stage.current);
    return () => io.disconnect();
  }, [capable]);

  useEffect(() => {
    if (!use3d) return;
    const c = canvas.current;
    const el = stage.current;
    if (!c || !el) return;
    let api: PoolRipples | null = null;
    let cancelled = false;
    let last = 0;
    const onMove = (e: PointerEvent) => {
      const now = performance.now();
      if (!api || now - last < 28) return;
      last = now;
      const r = c.getBoundingClientRect();
      api.drop((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, e.pointerType === 'mouse' ? 0.022 : 0.035);
    };
    const onDown = (e: PointerEvent) => {
      const r = c.getBoundingClientRect();
      api?.drop((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, 0.06, 0.04);
    };
    (async () => {
      const img = new Image();
      img.src = mediaSrc(POOL_SLUG, 1920);
      const [{ mountPoolRipples }] = await Promise.all([import('@/three/poolRipples'), img.decode().catch(() => undefined)]);
      if (cancelled) return;
      try {
        api = mountPoolRipples(c, img, { compact: window.innerWidth < 768, onFail: () => setFailed3d(true) });
      } catch {
        setFailed3d(true);
        return;
      }
      requestAnimationFrame(() => setReady(true));
      el.addEventListener('pointermove', onMove, { passive: true });
      el.addEventListener('pointerdown', onDown, { passive: true });
    })();
    return () => {
      cancelled = true;
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerdown', onDown);
      api?.dispose();
      setReady(false);
    };
  }, [use3d]);

  // Seção fixada em dois tempos. Primeiro "a câmera sobe": a foto da piscina sai do zoom e o painel entra.
  // Depois os ofurôs vêm para a frente: o cartão se ergue em perspectiva sobre a borda da água.
  useGsap(stage, ({ gsap, ScrollTrigger }) => {
    const mm = gsap.matchMedia();
    mm.add('(min-width: 768px)', () => {
      const tl = gsap.timeline({
        scrollTrigger: { trigger: stage.current, start: 'top top', end: '+=100%', pin: true, scrub: 0.6, anticipatePin: 1 },
      });
      tl.fromTo(photo.current, { scale: 1.25 }, { scale: 1, ease: 'none', duration: 0.5 }, 0)
        .fromTo(panel.current, { xPercent: -12, opacity: 0 }, { xPercent: 0, opacity: 1, ease: 'power2.out', duration: 0.4 }, 0.1)
        .fromTo(
          ofuro.current,
          { rotateX: 38, yPercent: 40, opacity: 0, transformPerspective: 1100, transformOrigin: '50% 100%' },
          { rotateX: 0, yPercent: 0, opacity: 1, ease: 'power2.out', duration: 0.45 },
          0.5,
        );
    });
    mm.add('(max-width: 767px)', () => {
      gsap.fromTo(photo.current, { scale: 1.1 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: stage.current, start: 'top bottom', end: 'bottom top', scrub: true } });
      gsap.fromTo(
        ofuro.current,
        { rotateX: 24, yPercent: 20, transformPerspective: 900, transformOrigin: '50% 100%' },
        { rotateX: 0, yPercent: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: ofuro.current, start: 'top 92%', once: true } },
      );
    });
    ScrollTrigger.refresh();
    return () => mm.revert();
  });

  return (
    <div ref={stage} data-testid="pool" data-station="lazer" className="on-dark relative h-[100svh] min-h-[560px] overflow-hidden bg-piscina text-white">
      <div ref={photo} className="absolute inset-0 will-change-transform">
        <Picture slug={POOL_SLUG} alt={POOL.photo.alt.replace('Vista aérea', 'Vista aérea, feita por drone,')} sizes="100vw" className="absolute inset-0" imgClassName="h-full w-full object-cover" />
        {use3d ? (
          <canvas
            ref={canvas}
            aria-hidden
            data-ready={ready}
            className={`absolute inset-0 h-full w-full touch-pan-y transition-opacity duration-700 ${ready ? 'opacity-100' : 'opacity-0'}`}
          />
        ) : null}
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(35deg,rgb(4_32_60/0.85)_0%,rgb(4_32_60/0.35)_40%,rgb(4_32_60/0)_65%)]" />
      <div className="shell pointer-events-none relative flex h-full items-end pb-[clamp(2rem,8vh,5rem)]">
        <div ref={panel} className="max-w-[560px]">
          <h3 className="font-sans text-[1.05rem] font-semibold text-onda">{POOL.name}</h3>
          <p className="mt-2 font-display text-step-4 leading-[0.98]">{POOL.temperature}</p>
          <p className="mt-5 max-w-[42ch] text-white/88">
            {POOL.text} {POOL.hours}
          </p>
          {ready ? (
            <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/25 px-4 py-2 text-[0.9rem] text-white/85">
              <span aria-hidden className="size-2 animate-pulse rounded-full bg-onda" />
              {touch ? 'Toque na água' : 'Passe o cursor sobre a água'}
            </p>
          ) : null}
        </div>
      </div>
      <figure
        ref={ofuro}
        data-testid="pool-ofuro-card"
        data-mascot-behind="lazer"
        className="pointer-events-none absolute right-[var(--gutter)] top-[calc(var(--header-h)+1.25rem)] w-[44vw] overflow-hidden rounded-[var(--radius-photo)] bg-mata text-white shadow-[var(--shadow-float)] md:bottom-[max(6.5rem,12vh)] md:right-[max(var(--gutter),calc((100%-1800px)/2))] md:top-auto md:w-[clamp(220px,22vw,340px)]"
      >
        <Picture slug={OFUROS.photos[0].slug} alt={OFUROS.photos[0].alt} sizes="(min-width: 768px) 22vw, 80vw" imgClassName="aspect-[4/3] h-auto w-full object-cover" />
        <figcaption className="flex flex-wrap items-baseline justify-between gap-x-3 px-3 py-2.5 md:px-4 md:py-3">
          <span className="font-sans text-[0.95rem] font-semibold text-onda">{OFUROS.name}</span>
          <span className="font-display text-[1.25rem] leading-none md:text-[1.6rem]">{OFUROS.temperature}</span>
        </figcaption>
      </figure>
    </div>
  );
}

function CourtGlyph() {
  return (
    <svg viewBox="0 0 120 70" aria-hidden className="h-auto w-28 text-mata/70" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="4" y="4" width="112" height="62" rx="2" />
      <path d="M60 4v62" strokeDasharray="3 3" />
      <path d="M60 14v42" strokeWidth="2.5" />
    </svg>
  );
}

export function Leisure() {
  const root = useRef<HTMLElement>(null);
  const pair = useRef<HTMLDivElement>(null);

  useGsap(root, (tools) => {
    const { gsap } = tools;
    revealMasks(tools, root.current!);
    // Os dois painéis de temperatura deslizam um em direção ao outro.
    const [a, b] = pair.current ? Array.from(pair.current.children) : [];
    if (a && b) {
      gsap.fromTo(a, { xPercent: -6 }, { xPercent: 0, ease: 'none', scrollTrigger: { trigger: pair.current, start: 'top bottom', end: 'top 35%', scrub: true } });
      gsap.fromTo(b, { xPercent: 6 }, { xPercent: 0, ease: 'none', scrollTrigger: { trigger: pair.current, start: 'top bottom', end: 'top 35%', scrub: true } });
    }
  });

  return (
    <section id="lazer" ref={root} aria-labelledby="lazer-title" className="relative bg-cal">
      <div className="shell grid gap-6 pb-14 pt-[clamp(4rem,10vw,8rem)] lg:grid-cols-12">
        <h2 id="lazer-title" className="text-step-4 text-mata lg:col-span-7">
          Água, sombra e tempo livre.
        </h2>
        <p className="measure self-end text-tinta-2 lg:col-span-4 lg:col-start-9">
          Uma piscina principal, três ofurôs, redário, bar molhado e áreas verdes para todas as idades, sob a copa de árvores altas.
        </p>
      </div>

      <PoolStage />

      <div className="shell py-[clamp(4rem,9vw,7rem)]">
        <div ref={pair} className="grid gap-4 md:grid-cols-2">
          <article className="on-dark relative isolate overflow-hidden rounded-[var(--radius-panel)] bg-piscina p-8 text-white sm:p-10">
            <Picture slug="piscina-tarde-1609" alt="Piscina principal à tarde, com a tenda branca e os prédios do hotel entre as árvores" sizes="(min-width: 768px) 45vw, 100vw" className="absolute inset-0 -z-10" imgClassName="h-full w-full object-cover opacity-55 mix-blend-luminosity" />
            <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(10_95_168/0.35),rgb(6_52_96/0.92))]" />
            <h3 className="font-sans text-[1.05rem] font-semibold text-white">Piscina principal</h3>
            <p className="mt-24 font-display text-[clamp(2.8rem,5.6vw,5.4rem)] leading-[0.92]">
              Temperatura
              <br />
              ambiente
            </p>
            <p className="mt-6 max-w-[36ch] text-white/88">Água fresca para mergulhar nos dias quentes do interior. {POOL.hours}</p>
          </article>
          <article data-testid="ofuros" className="relative isolate overflow-hidden rounded-[var(--radius-panel)] bg-sol p-8 text-tinta sm:p-10">
            <Picture slug={OFUROS.photos[0].slug} alt={OFUROS.photos[0].alt} sizes="(min-width: 768px) 45vw, 100vw" className="absolute inset-0 -z-10" imgClassName="h-full w-full object-cover" />
            <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(245_195_48/0.55),rgb(232_120_42/0.92))]" />
            <h3 className="font-sans text-[1.05rem] font-semibold text-tinta">{OFUROS.name}</h3>
            <p className="mt-24 font-display text-[clamp(4.5rem,11vw,9.5rem)] leading-[0.85] tracking-[-0.03em]">
              {OFUROS.temperature.split(' ')[0]}
              <span className="-ml-[0.14em]"> {OFUROS.temperature.split(' ')[1]}</span>
            </p>
            <p className="mt-6 max-w-[36ch] text-tinta/90">{OFUROS.text}</p>
            <p className="mt-3 max-w-[40ch] text-[0.92rem] text-tinta/80">{OFUROS.usage}</p>
          </article>
        </div>

        <ul aria-label="Estrutura de lazer" className="no-scrollbar -mx-[var(--gutter)] mt-16 flex snap-x snap-mandatory scroll-px-[var(--gutter)] gap-4 overflow-x-auto px-[var(--gutter)] pb-2 md:mx-0 md:grid md:snap-none md:grid-cols-12 md:gap-x-6 md:gap-y-14 md:overflow-visible md:px-0">
          {LEISURE.map((item, i) => {
            const layout = [
              'md:col-span-5',
              'md:col-span-7 md:pt-24',
              'md:col-span-4',
              'md:col-span-3 md:self-center',
              'md:col-span-5 md:-mt-10',
            ][i];
            const ratio = ['aspect-[4/5]', 'aspect-[16/10]', 'aspect-square', '', 'aspect-[4/5]'][i];
            return (
              <li key={item.id} className={`w-[78vw] shrink-0 snap-start sm:w-[46vw] md:w-auto ${layout}`}>
                {item.photo ? (
                  <div data-reveal="mask" className="group overflow-hidden rounded-[var(--radius-photo)]">
                    <Picture
                      slug={item.photo.slug}
                      alt={item.photo.alt}
                      sizes="(min-width: 768px) 40vw, 78vw"
                      imgClassName={`${ratio} h-auto w-full object-cover transition-transform duration-[1.6s] ease-[var(--ease-water)] group-hover:scale-[1.04]`}
                    />
                  </div>
                ) : (
                  <div className="grid aspect-[4/5] place-items-center rounded-[var(--radius-panel)] bg-cal-2 md:aspect-auto md:py-16">
                    <CourtGlyph />
                  </div>
                )}
                <h3 className="mt-4 font-display text-step-2 text-mata">{item.name}</h3>
                <p className="mt-1 max-w-[38ch] text-[0.98rem] text-tinta-2">{item.text}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
