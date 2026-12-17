import type { Testimonial } from '@/data/reputation';

/** Depoimento publicado pelo hotel, citado sem edição, com autor e fonte como o hotel os rotula. */
export function Quote({ t, tone = 'light', className = '' }: { t: Testimonial; tone?: 'light' | 'dark'; className?: string }) {
  const dark = tone === 'dark';
  return (
    <figure className={`flex flex-col ${className}`}>
      <span aria-hidden className={`font-display text-[4.5rem] leading-[0.6] ${dark ? 'text-sol' : 'text-arara'}`}>
        “
      </span>
      <blockquote className="-mt-2">
        <p className={`text-step-1 leading-snug ${dark ? 'text-cal' : 'text-tinta'}`}>{t.quote}</p>
      </blockquote>
      <figcaption className="mt-5 text-[0.95rem]">
        <span className={`font-semibold ${dark ? 'text-cal' : 'text-mata'}`}>{t.author}</span>
        <span className={dark ? 'text-cal/70' : 'text-tinta-2'}> · {t.source}</span>
      </figcaption>
    </figure>
  );
}
