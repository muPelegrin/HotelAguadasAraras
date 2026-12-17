import { HOTEL, WHATSAPP } from '@/data/hotel';
import { buttonClass } from '@/components/Button';
import { PoliciesButton } from '@/components/PoliciesDialog';
import { MailIcon, PhoneIcon, PinIcon, WhatsAppIcon } from '@/components/icons';

export function Location() {
  const contacts = [
    { icon: PhoneIcon, label: 'Recepção', value: HOTEL.phones.reception.display, href: `tel:${HOTEL.phones.reception.tel}`, external: false },
    { icon: WhatsAppIcon, label: 'WhatsApp de reservas', value: HOTEL.phones.reservations.display, href: WHATSAPP.reservations, external: true },
    { icon: WhatsAppIcon, label: 'Eventos', value: HOTEL.phones.events.display, href: WHATSAPP.events, external: true },
    { icon: MailIcon, label: 'E-mail', value: HOTEL.email, href: `mailto:${HOTEL.email}`, external: false },
  ];
  return (
    <section id="contato" aria-labelledby="contato-title" className="bg-cal-2 py-[clamp(5rem,10vw,8rem)]">
      <div className="shell grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 id="contato-title" className="text-step-4 text-mata">
            Como chegar e falar com a gente.
          </h2>
          <address className="mt-8 not-italic">
            <p className="flex gap-3 text-step-1 leading-snug text-tinta">
              <PinIcon className="mt-1 size-6 shrink-0 text-arara" />
              <span>
                {HOTEL.address.full}
                <span className="mt-1 block text-[1rem] text-tinta-2">{HOTEL.address.reference}</span>
              </span>
            </p>
            <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {contacts.map((c) => (
                <li key={c.label} className={c.label === 'E-mail' ? 'sm:col-span-2 lg:col-span-1 xl:col-span-2' : undefined}>
                  <a
                    href={c.href}
                    {...(c.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3.5 transition-colors hover:bg-cal"
                  >
                    <c.icon className="size-5 shrink-0 text-folha" />
                    <span className="min-w-0">
                      <span className="block text-[0.85rem] text-tinta-2">{c.label}</span>
                      <span className="block break-all font-semibold text-mata">{c.value}</span>
                    </span>
                    {c.external ? <span className="sr-only"> (abre em nova aba)</span> : null}
                  </a>
                </li>
              ))}
            </ul>
          </address>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={HOTEL.links.directions} target="_blank" rel="noopener noreferrer" className={buttonClass('primary')}>
              Como chegar pelo Google Maps<span className="sr-only"> (abre em nova aba)</span>
            </a>
            <a href={HOTEL.links.waze} target="_blank" rel="noopener noreferrer" className={buttonClass('outline')}>
              Abrir no Waze<span className="sr-only"> (abre em nova aba)</span>
            </a>
          </div>
          {/* <div>, não <p>: o botão traz um <dialog>, que não pode ficar dentro de parágrafo (quebra a hidratação). */}
          <div className="mt-8 text-[0.95rem] text-tinta-2">
            Check-in a partir das 14h e check-out até as 12h.{' '}
            <PoliciesButton className="font-semibold text-piscina underline underline-offset-4" />
          </div>
        </div>
        <div className="min-h-[360px] overflow-hidden rounded-[var(--radius-panel)] bg-cal lg:col-span-7">
          <iframe
            src={HOTEL.links.mapEmbed}
            title="Mapa com a localização do Hotel Água das Araras, em Paraguaçu Paulista"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-full min-h-[360px] w-full border-0 lg:min-h-[560px]"
          />
        </div>
      </div>
    </section>
  );
}
