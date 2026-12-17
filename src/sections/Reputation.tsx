import { REVIEW_PLATFORMS, REVIEW_THEMES, TESTIMONIALS, visibleRatings } from '@/data/reputation';
import { ExternalIcon } from '@/components/icons';
import { Quote } from '@/components/Quote';

const fmt = (n: number) => n.toLocaleString('pt-BR');
const fmtDate = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`;

/**
 * Reputação sem nada inventado: os depoimentos que o próprio hotel publica, os temas recorrentes das
 * avaliações públicas e o caminho para lê-las na fonte. Uma nota só aparece depois que o hotel a confere
 * (ver src/data/reputation.ts).
 */
export function Reputation() {
  const verified = new Map(visibleRatings().map((p) => [p.name, p]));
  const guests = TESTIMONIALS.filter((t) => t.topic === 'hospedagem');
  return (
    <section id="avaliacoes" aria-labelledby="avaliacoes-title" className="bg-cal py-[clamp(5rem,10vw,8rem)]">
      <div className="shell">
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 id="avaliacoes-title" className="text-step-4 text-mata">
              O que os hóspedes contam.
            </h2>
            <p className="measure mt-6 text-tinta-2">
              As avaliações estão nas plataformas onde foram escritas. Leia na fonte, com data, nota e comentário de cada hóspede.
            </p>
            <ul className="mt-10 space-y-3">
              {REVIEW_PLATFORMS.map((p) => {
                const v = verified.get(p.name);
                return (
                  <li key={p.name}>
                    <a
                      href={p.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center justify-between gap-4 rounded-2xl border border-tinta/12 bg-white px-5 py-4 transition-colors hover:border-mata"
                    >
                      <span>
                        <span className="block font-semibold text-mata">Ler avaliações no {p.name}</span>
                        {v ? (
                          <span className="block text-[0.9rem] text-tinta-2">
                            {String(v.rating).replace('.', ',')} de {v.scale}, em {fmt(v.count!)} avaliações (conferido em {fmtDate(v.verifiedAt!)})
                          </span>
                        ) : null}
                      </span>
                      <ExternalIcon className="size-5 shrink-0 text-tinta-2 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      <span className="sr-only"> (abre em nova aba)</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            <div className="grid gap-12">
              {guests.map((t) => (
                <Quote key={t.author} t={t} />
              ))}
            </div>
            <p className="mt-8 text-[0.88rem] text-tinta-2">Depoimentos publicados pelo hotel em aguadasararas.com.br.</p>
          </div>
        </div>

        <div className="mt-20 border-t border-tinta/12 pt-12">
          <h3 className="font-sans text-[1.05rem] font-semibold text-folha">Temas mais frequentes nas avaliações públicas</h3>
          <ul className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {REVIEW_THEMES.map((t) => (
              <li key={t.title}>
                <p className="font-display text-step-2 leading-none text-mata">{t.title}</p>
                <p className="mt-3 leading-snug text-tinta">{t.text}</p>
              </li>
            ))}
          </ul>
          <p className="mt-8 text-[0.88rem] text-tinta-2">
            Síntese feita a partir de avaliações públicas no Tripadvisor, Booking.com e outras plataformas, consultadas em dezembro de 2026. Não são citações literais.
          </p>
        </div>
      </div>
    </section>
  );
}
