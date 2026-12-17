import { TOURISM } from '@/data/tourism';
import { PinIcon } from '@/components/icons';

export function Tourism() {
  return (
    <section id="turismo" aria-labelledby="turismo-title" className="on-dark bg-noite py-[clamp(5rem,10vw,8rem)] text-cal">
      <div className="shell">
        <div className="grid gap-6 lg:grid-cols-12">
          <h2 id="turismo-title" className="text-step-4 lg:col-span-7">
            Paraguaçu Paulista, para conhecer.
          </h2>
          <p className="measure self-end text-cal/75 lg:col-span-4 lg:col-start-9">
            Atrativos da cidade indicados pelo hotel. Horários e funcionamento podem mudar; confirme antes de sair.
          </p>
        </div>
        <ul className="mt-14 grid border-t border-white/12 md:grid-cols-2 lg:grid-cols-3">
          {TOURISM.map((a) => (
            <li key={a.name} className="flex flex-col border-b border-white/12 py-8 md:px-6 md:[&:nth-child(2n+1)]:pl-0 lg:[&:nth-child(2n+1)]:pl-6 lg:[&:nth-child(3n+1)]:pl-0">
              <p className="text-[0.9rem] font-semibold text-onda">{a.kind}</p>
              <h3 className="mt-2 font-display text-step-2 leading-tight">{a.name}</h3>
              <p className="mt-3 max-w-[40ch] text-cal/80">{a.text}</p>
              {a.contact ? <p className="mt-2 text-[0.92rem] text-cal/70">Contato: {a.contact}</p> : null}
              <a
                href={a.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-auto inline-flex items-center gap-2 self-start pt-6 text-[0.95rem] font-semibold text-sol underline-offset-4 hover:underline"
              >
                <PinIcon className="size-4" />
                Ver no mapa<span className="sr-only">: {a.name} (Google Maps, abre em nova aba)</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
