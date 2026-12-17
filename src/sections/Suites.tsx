'use client';

import { useRef, useState, type KeyboardEvent, type PointerEvent as RPointerEvent } from 'react';
import { SUITES, SUITE_AMENITIES } from '@/data/suites';
import { WHATSAPP } from '@/data/hotel';
import { Carousel } from '@/components/Carousel';
import { Lightbox } from '@/components/Lightbox';
import { BookingTrigger } from '@/components/BookingProvider';
import { buttonClass } from '@/components/Button';
import { PersonIcon, WhatsAppIcon } from '@/components/icons';

function Capacity({ n }: { n: number }) {
  return (
    <span className="inline-flex items-center gap-3">
      <span aria-hidden className="flex -space-x-1.5 text-folha">
        {Array.from({ length: n }, (_, i) => (
          <PersonIcon key={i} className="size-5 rounded-full bg-cal-2" />
        ))}
      </span>
      <span className="font-semibold text-mata">Até {n} hóspedes</span>
    </span>
  );
}

/** Inclinação 3D sutil do quadro da foto conforme o cursor (CSS 3D). */
function useTilt() {
  const ref = useRef<HTMLDivElement>(null);
  const onMove = (e: RPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !ref.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = ref.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    ref.current.style.setProperty('--ry', `${x * 4}deg`);
    ref.current.style.setProperty('--rx', `${-y * 3}deg`);
  };
  const onLeave = () => {
    ref.current?.style.setProperty('--ry', '0deg');
    ref.current?.style.setProperty('--rx', '0deg');
  };
  return { ref, onPointerMove: onMove, onPointerLeave: onLeave };
}

export function Suites() {
  const [active, setActive] = useState(0);
  const [viewer, setViewer] = useState<number | null>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const tilt = useTilt();
  const suite = SUITES[active];

  const select = (i: number) => {
    const next = (i + SUITES.length) % SUITES.length;
    setActive(next);
    tabs.current[next]?.focus();
  };
  const onTabKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, number> = {
      ArrowRight: active + 1,
      ArrowDown: active + 1,
      ArrowLeft: active - 1,
      ArrowUp: active - 1,
      Home: 0,
      End: SUITES.length - 1,
    };
    if (e.key in keys) {
      e.preventDefault();
      select(keys[e.key]);
    }
  };

  return (
    <section id="suites" aria-labelledby="suites-title" className="bg-cal-2 py-[clamp(5rem,11vw,9rem)]">
      <div className="shell">
        <div className="grid gap-6 lg:grid-cols-12">
          <h2 id="suites-title" className="text-step-4 text-mata lg:col-span-6">
            Quatro suítes para cada jeito de viajar.
          </h2>
          <div className="self-end lg:col-span-5 lg:col-start-8">
            <p className="text-tinta-2">Todas as categorias contam com as mesmas comodidades:</p>
            <ul aria-label="Comodidades de todas as suítes" className="mt-3 flex flex-wrap gap-2">
              {SUITE_AMENITIES.map((a) => (
                <li key={a} className="rounded-full border border-tinta/15 px-3 py-1 text-[0.88rem] text-tinta">
                  {a}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-14 grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div
            role="tablist"
            aria-label="Categorias de suíte"
            aria-orientation="vertical"
            onKeyDown={onTabKey}
            className="no-scrollbar -mx-[var(--gutter)] flex gap-2 overflow-x-auto px-[var(--gutter)] lg:col-span-4 lg:mx-0 lg:flex-col lg:gap-0 lg:overflow-visible lg:px-0"
          >
            {SUITES.map((s, i) => {
              const selected = i === active;
              return (
                <button
                  key={s.id}
                  ref={(el) => {
                    tabs.current[i] = el;
                  }}
                  role="tab"
                  id={`tab-${s.id}`}
                  aria-selected={selected}
                  aria-controls={`panel-${s.id}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActive(i)}
                  className={`group relative shrink-0 rounded-full border px-5 py-3 text-left transition-colors lg:rounded-none lg:border-0 lg:border-b lg:border-tinta/12 lg:px-0 lg:py-6 ${
                    selected ? 'border-mata bg-mata text-cal lg:bg-transparent lg:text-mata' : 'border-tinta/15 text-tinta-2 hover:text-mata'
                  }`}
                >
                  <span className="block whitespace-nowrap font-display text-[1.15rem] leading-tight lg:whitespace-normal lg:text-step-2">{s.name}</span>
                  <span className={`mt-1 hidden text-[0.9rem] lg:block ${selected ? 'text-folha' : 'text-tinta-2'}`}>
                    {s.profile}, até {s.capacity} hóspedes
                  </span>
                  <span
                    aria-hidden
                    className={`absolute -bottom-px left-0 hidden h-0.5 bg-arara transition-all duration-700 ease-[var(--ease-water)] lg:block ${selected ? 'w-full' : 'w-0'}`}
                  />
                </button>
              );
            })}
          </div>

          <div
            key={suite.id}
            role="tabpanel"
            id={`panel-${suite.id}`}
            aria-labelledby={`tab-${suite.id}`}
            className="suite-panel grid gap-8 lg:col-span-8 xl:grid-cols-[1.35fr_1fr]"
          >
            <div ref={tilt.ref} onPointerMove={tilt.onPointerMove} onPointerLeave={tilt.onPointerLeave} className="tilt">
              <Carousel slides={suite.photos} label={`Fotos da ${suite.name}`} sizes="(min-width: 1280px) 40vw, (min-width: 1024px) 60vw, 100vw" onExpand={setViewer} />
            </div>
            <div>
              <p className="text-[0.95rem] font-semibold text-folha">{suite.profile}</p>
              <h3 className="mt-2 text-step-3 text-mata">{suite.name}</h3>
              <div className="mt-4">
                <Capacity n={suite.capacity} />
              </div>
              <p className="mt-5 text-tinta-2">{suite.description}</p>
              <ul aria-label="Comodidades" className="mt-6 grid grid-cols-2 gap-x-4 gap-y-2 text-[0.95rem] text-tinta">
                {SUITE_AMENITIES.map((a) => (
                  <li key={a} className="flex items-center gap-2">
                    <span aria-hidden className="size-1.5 rounded-full bg-piscina" />
                    {a}
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex flex-wrap gap-3">
                <BookingTrigger context={`${suite.name}: até ${suite.capacity} hóspedes. A suíte é escolhida no motor de reservas, depois das datas.`}>
                  Reservar esta suíte
                </BookingTrigger>
                <a href={WHATSAPP.reservations} target="_blank" rel="noopener noreferrer" className={buttonClass('outline')}>
                  <WhatsAppIcon className="size-5" />
                  Tirar dúvidas
                  <span className="sr-only"> pelo WhatsApp (abre em nova aba)</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Lightbox items={suite.photos} index={viewer} label={suite.name} onClose={() => setViewer(null)} onIndex={setViewer} />
    </section>
  );
}
