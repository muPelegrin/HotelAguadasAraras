'use client';

import { useEffect, useRef, useState } from 'react';
import { NAV } from '@/data/nav';
import { BookingTrigger } from './BookingProvider';
import { MobileMenu } from './MobileMenu';
import { MenuIcon } from './icons';

/**
 * Cabeçalho: transparente sobre o hero, vidro escuro depois de 40 px; some ao descer e volta ao subir.
 * O link ativo acompanha a seção visível.
 */
export function Header() {
  const [state, setState] = useState<'top' | 'solid'>('top');
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState<string>('');
  const lastY = useRef(0);

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const y = window.scrollY;
        setState(y > 40 ? 'solid' : 'top');
        const goingDown = y > lastY.current + 4;
        const goingUp = y < lastY.current - 4;
        if (goingDown && y > window.innerHeight * 0.9) setHidden(true);
        else if (goingUp || y < 200) setHidden(false);
        lastY.current = y;
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  useEffect(() => {
    const sections = NAV.map((n) => document.querySelector<HTMLElement>(n.href)).filter((s): s is HTMLElement => Boolean(s));
    if (!sections.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(`#${e.target.id}`);
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  const solid = state === 'solid';

  return (
    <>
      <header
        data-site-header
        data-state={state}
        className={`on-dark fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,transform,backdrop-filter] duration-500 ease-[var(--ease-water)] ${
          solid ? 'bg-mata/85 shadow-[0_1px_0_rgb(255_255_255/0.06)] backdrop-blur-md' : 'bg-transparent'
        } ${hidden && !menuOpen ? '-translate-y-full focus-within:translate-y-0' : 'translate-y-0'}`}
      >
        <div className="shell flex h-[var(--header-h)] items-center justify-between gap-6">
          <a href="#inicio" className="shrink-0 rounded-md" aria-label="Hotel Água das Araras, voltar ao início">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/logo-branca.webp"
              alt=""
              width={600}
              height={221}
              className={`h-auto transition-[width] duration-500 ease-[var(--ease-water)] ${solid ? 'w-[124px]' : 'w-[140px] sm:w-[164px]'}`}
            />
          </a>
          <nav aria-label="Seções" className="hidden xl:block">
            <ul className="flex items-center gap-1">
              {NAV.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    aria-current={active === item.href ? 'location' : undefined}
                    className="relative rounded-full px-3.5 py-2 text-[0.95rem] text-white/85 transition-colors hover:text-white aria-[current=location]:text-white after:absolute after:inset-x-3.5 after:bottom-1 after:h-px after:origin-left after:scale-x-0 after:bg-sol after:transition-transform after:duration-500 hover:after:scale-x-100 aria-[current=location]:after:scale-x-100"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center gap-2">
            <BookingTrigger className="!min-h-11 !px-5 text-[0.95rem]">Reservar</BookingTrigger>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-haspopup="dialog"
              aria-expanded={menuOpen}
              className="grid size-11 place-items-center rounded-full text-white transition-colors hover:bg-white/10 xl:hidden"
            >
              <MenuIcon className="size-6" />
              <span className="sr-only">Abrir menu</span>
            </button>
          </div>
        </div>
      </header>
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  );
}
