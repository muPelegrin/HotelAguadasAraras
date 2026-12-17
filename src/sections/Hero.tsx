'use client';

import { Fragment, useEffect, useRef, useState } from 'react';
import { BookingTrigger } from '@/components/BookingProvider';
import { BookingForm } from '@/components/BookingForm';
import { ButtonLink } from '@/components/Button';
import { Picture, mediaSrc } from '@/components/Picture';
import { isLiteEnvironment, useMotionPrefs } from '@/hooks/useMotionPrefs';
import { useGsap } from '@/hooks/useGsap';
import { canUseWebGL } from '@/three/support';
import { clipFor, MQ } from '@/motion/motion-config';
import type { HeroDroplets } from '@/three/heroDroplets';

const STILL = 'hero-aereo';

/** O título, linha a linha e palavra a palavra: cada palavra entra com o próprio atraso (CSS, fora do caminho do LCP). */
const TITLE = [['Seu', 'refúgio'], ['em', 'meio', 'à', 'natureza.']];

/** Vídeo aéreo: 720p em telas a partir de 900 px, 480p abaixo. */
const VIDEO = { wide: '/media/hero-720.mp4', narrow: '/media/hero-480.mp4', breakpoint: 900 };

/**
 * Script inline logo depois do <video>: se o ambiente não for leve, o download começa durante a leitura
 * do HTML, sem esperar o JavaScript da página (o primeiro quadro do vídeo é o LCP medido no celular).
 * O efeito do componente assume depois, sem baixar de novo.
 */
const EARLY_VIDEO = `(function(v){try{if(!v||(${isLiteEnvironment.toString()})(window))return;v.muted=true;v.addEventListener('playing',function(){v.setAttribute('data-playing','')},{once:true});v.src=innerWidth>=${VIDEO.breakpoint}?'${VIDEO.wide}':'${VIDEO.narrow}';var p=v.play();if(p)p.catch(function(){})}catch(e){}})(document.currentScript&&document.currentScript.previousElementSibling)`;

/** Espera o vídeo ter quadros; se não vier em 4 s, usa o pôster como fundo do 3D. */
function mediaSource(video: HTMLVideoElement): Promise<HTMLVideoElement | HTMLImageElement> {
  if (video.readyState >= 2) return Promise.resolve(video);
  return new Promise((resolve) => {
    const fallback = async () => {
      const img = new Image();
      img.src = mediaSrc(STILL, 1280);
      try {
        await img.decode();
      } catch {
        /* o pôster é estático; se falhar, o 3D usa a textura vazia */
      }
      resolve(img);
    };
    const timer = window.setTimeout(() => {
      video.removeEventListener('loadeddata', ok);
      fallback();
    }, 4000);
    const ok = () => {
      window.clearTimeout(timer);
      resolve(video);
    };
    video.addEventListener('loadeddata', ok, { once: true });
  });
}

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const media = useRef<HTMLDivElement>(null);
  const coords = useRef<HTMLParagraphElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const prefs = useMotionPrefs();
  // 3D: derivado (navegador pronto, sem modo leve, WebGL com GPU) e desligado de vez se o contexto falhar.
  const [failed3d, setFailed3d] = useState(false);
  const use3d = prefs.ready && !prefs.lite && !failed3d && canUseWebGL();
  const [ready, setReady] = useState(false);

  // Vídeo: só toca quando o visitante não pediu menos movimento e a conexão comporta.
  useEffect(() => {
    if (!prefs.ready) return;
    const v = video.current;
    if (!v) return;
    v.muted = true;
    v.defaultMuted = true;
    if (prefs.lite) {
      v.pause();
      return;
    }
    // O vídeo só aparece (data-playing) quando há quadros tocando; até lá fica a foto parada.
    const mark = () => v.setAttribute('data-playing', '');
    if (!v.paused && v.readyState > 2) mark();
    else v.addEventListener('playing', mark, { once: true });
    const src = window.innerWidth >= VIDEO.breakpoint ? VIDEO.wide : VIDEO.narrow;
    // O script inline pode já ter definido a fonte: não reinicia o download.
    if (!v.getAttribute('src')) v.src = src;
    v.play().catch(() => {
      /* autoplay bloqueado: a foto parada continua visível */
    });
    return () => v.removeEventListener('playing', mark);
  }, [prefs.ready, prefs.lite]);

  // Gotas 3D carregadas sob demanda.
  useEffect(() => {
    if (!use3d) return;
    const v = video.current;
    const c = canvas.current;
    if (!v || !c) return;
    let cancelled = false;
    let api: HeroDroplets | null = null;
    const fine = window.matchMedia('(pointer: fine)').matches;

    const onPointer = (e: PointerEvent) => {
      api?.setPointer((e.clientX / window.innerWidth) * 2 - 1, -((e.clientY / window.innerHeight) * 2 - 1));
    };
    const onScroll = () => {
      const h = root.current?.offsetHeight || window.innerHeight;
      api?.setScroll(Math.min(1, Math.max(0, window.scrollY / h)));
    };

    (async () => {
      const [{ mountHeroDroplets }, source] = await Promise.all([import('@/three/heroDroplets'), mediaSource(v)]);
      if (cancelled) return;
      try {
        api = mountHeroDroplets(c, source, { compact: window.innerWidth < 768, envUrl: mediaSrc(STILL, 960), onFail: () => setFailed3d(true) });
      } catch {
        setFailed3d(true);
        return;
      }
      onScroll();
      requestAnimationFrame(() => setReady(true));
      if (fine) window.addEventListener('pointermove', onPointer, { passive: true });
      window.addEventListener('scroll', onScroll, { passive: true });
    })();

    return () => {
      cancelled = true;
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('scroll', onScroll);
      api?.dispose();
      setReady(false);
    };
  }, [use3d]);

  // Camadas em velocidades distintas: a foto desce devagar, as gotas têm profundidade própria (setScroll),
  // o texto sobe mais rápido e as coordenadas mais ainda. A primeira rolagem recolhe a mídia numa janela
  // arredondada, a mesma forma de onde ela se abriu na chegada.
  useGsap(root, ({ gsap }) => {
    const trigger = { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true };
    gsap.to(media.current, { yPercent: 14, scale: 1.06, ease: 'none', scrollTrigger: trigger });
    gsap.to(content.current, { yPercent: -22, opacity: 0.1, ease: 'none', scrollTrigger: { ...trigger, end: '75% top' } });
    gsap.to(bar.current, { yPercent: -40, opacity: 0, ease: 'none', scrollTrigger: { ...trigger, end: '45% top' } });
    gsap.to(coords.current, { yPercent: -140, opacity: 0, ease: 'none', scrollTrigger: { ...trigger, end: '50% top' } });
    const fold = { trigger: root.current, start: 'top top', end: '60% top', scrub: 0.4 };
    gsap.fromTo(frame.current, { clipPath: clipFor('window', 0) }, { clipPath: clipFor('window', 1), ease: 'none', scrollTrigger: fold });
    if (window.matchMedia(MQ.tablet).matches) {
      gsap.fromTo(frame.current, { scale: 1 }, { scale: 0.96, ease: 'none', scrollTrigger: fold });
    }
    if (window.matchMedia('(pointer: fine)').matches && content.current) {
      const x = gsap.quickTo(content.current, 'x', { duration: 1.2, ease: 'power3.out' });
      const y = gsap.quickTo(content.current, 'y', { duration: 1.2, ease: 'power3.out' });
      const move = (e: PointerEvent) => {
        x(((e.clientX / window.innerWidth) - 0.5) * -14);
        y(((e.clientY / window.innerHeight) - 0.5) * -8);
      };
      window.addEventListener('pointermove', move, { passive: true });
      return () => window.removeEventListener('pointermove', move);
    }
  });

  return (
    <section id="inicio" ref={root} aria-label="Apresentação" className="on-dark relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-mata text-white">
      <div ref={frame} className="hero-frame absolute inset-0 -z-10 will-change-transform">
      <div ref={media} className="hero-media absolute inset-0 will-change-transform">
        {/* A foto parada (primeiro quadro do vídeo) é o LCP: srcset responsivo e prioridade alta. */}
        <Picture
          slug={STILL}
          alt="Vista aérea da piscina do Hotel Água das Araras entre gramados e árvores"
          sizes="100vw"
          priority
          className="absolute inset-0"
          imgClassName="h-full w-full object-cover"
        />
        <video
          ref={video}
          muted
          playsInline
          loop
          preload="none"
          aria-hidden
          tabIndex={-1}
          // src e data-playing podem ser definidos pelo script inline antes da hidratação.
          suppressHydrationWarning
          className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-700 data-playing:opacity-100"
        />
        <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: EARLY_VIDEO }} />
        {use3d ? (
          <canvas
            ref={canvas}
            aria-hidden
            data-ready={ready}
            className={`absolute inset-0 h-full w-full transition-opacity duration-1000 ${ready ? 'opacity-100' : 'opacity-0'}`}
          />
        ) : null}
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgb(6_20_15/0.55)_0%,rgb(6_20_15/0)_26%),linear-gradient(20deg,rgb(9_30_23/0.92)_0%,rgb(9_30_23/0.55)_38%,rgb(9_30_23/0)_68%)]" />
      </div>
      </div>

      <div className="shell relative flex flex-1 flex-col justify-end pb-[clamp(1.75rem,5vh,3.5rem)] pt-[calc(var(--header-h)+3rem)]">
        <div ref={content} className="max-w-[1280px] will-change-transform">
          <h1 className="text-step-5 leading-[0.96] tracking-[-0.02em]">
            {TITLE.map((line, li) => (
              <Fragment key={li}>
                {li > 0 ? ' ' : null}
                <span className="hero-line">
                  {line.map((word, wi) => (
                    <Fragment key={word}>
                      {wi > 0 ? ' ' : null}
                      <span className="hero-word" style={{ '--w': TITLE.slice(0, li).flat().length + wi } as React.CSSProperties}>
                        {word}
                      </span>
                    </Fragment>
                  ))}
                </span>
              </Fragment>
            ))}
          </h1>
          <p className="hero-fade mt-6 max-w-[34ch] text-step-1 leading-snug text-white/88">
            Descanso, lazer e hospitalidade em Paraguaçu Paulista, no interior de São Paulo.
          </p>
          <div className="hero-fade mt-8 flex flex-wrap gap-3" style={{ animationDelay: '1.05s' }}>
            <BookingTrigger>Reservar hospedagem</BookingTrigger>
            <ButtonLink href="#hotel" variant="ghost">
              Conhecer o hotel
            </ButtonLink>
          </div>
        </div>

        {/* GSAP move o invólucro; a entrada em CSS fica no elemento interno (evita capturar opacidade 0). */}
        <div ref={bar} className="mt-10 hidden max-w-[1280px] lg:block">
          <div className="hero-fade rounded-[var(--radius-panel)] border border-white/12 bg-mata/55 p-5 backdrop-blur-md" style={{ animationDelay: '1.25s' }}>
            <BookingForm layout="bar" />
          </div>
        </div>
      </div>

      <p
        ref={coords}
        aria-label="Coordenadas do hotel: 22 graus e 25 minutos sul, 50 graus e 36 minutos oeste"
        className="hero-fade pointer-events-none absolute right-[max(var(--gutter),calc((100%-1800px)/2))] top-[calc(var(--header-h)+2.5rem)] hidden font-sans text-[0.8rem] tracking-[0.06em] text-white/70 [writing-mode:vertical-rl] md:block"
        style={{ animationDelay: '1.4s' }}
      >
        22°25′S 50°36′O
      </p>
    </section>
  );
}
