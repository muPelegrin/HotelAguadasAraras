import { HOTEL, WHATSAPP } from '@/data/hotel';
import { NAV } from '@/data/nav';
import { PoliciesButton } from '@/components/PoliciesDialog';
import { FacebookIcon, InstagramIcon } from '@/components/icons';

const ext = { target: '_blank', rel: 'noopener noreferrer' } as const;
const link = 'text-cal/80 transition-colors hover:text-sol';

export function Footer() {
  return (
    <footer className="on-dark bg-mata pb-28 pt-20 text-cal md:pb-12">
      <div className="shell grid gap-12 md:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/logo-branca.webp" alt="Hotel Água das Araras" width={600} height={221} loading="lazy" className="h-auto w-[180px]" />
          <p className="mt-6 max-w-[34ch] text-cal/75">Hotel de lazer, Day Use e eventos em Paraguaçu Paulista, no interior de São Paulo.</p>
          <div className="mt-6 flex gap-2">
            <a href={HOTEL.social.instagram} {...ext} className="grid size-11 place-items-center rounded-full border border-white/20 hover:border-sol hover:text-sol">
              <InstagramIcon className="size-5" />
              <span className="sr-only">Instagram (abre em nova aba)</span>
            </a>
            <a href={HOTEL.social.facebook} {...ext} className="grid size-11 place-items-center rounded-full border border-white/20 hover:border-sol hover:text-sol">
              <FacebookIcon className="size-5" />
              <span className="sr-only">Facebook (abre em nova aba)</span>
            </a>
          </div>
        </div>

        <nav aria-label="Rodapé" className="lg:col-span-2">
          <h2 className="font-sans text-[0.95rem] font-semibold text-cal">Navegação</h2>
          <ul className="mt-4 space-y-2.5">
            {NAV.map((n) => (
              <li key={n.href}>
                <a href={n.href} className={link}>
                  {n.label}
                </a>
              </li>
            ))}
            <li>
              <a href="#avaliacoes" className={link}>
                Avaliações
              </a>
            </li>
            <li>
              <a href="#turismo" className={link}>
                Turismo na região
              </a>
            </li>
          </ul>
        </nav>

        <div className="lg:col-span-3">
          <h2 className="font-sans text-[0.95rem] font-semibold text-cal">Central de atendimento</h2>
          <address className="mt-4 space-y-2.5 not-italic">
            <p className="text-cal/80">{HOTEL.address.full}</p>
            <p>
              <a href={`tel:${HOTEL.phones.reception.tel}`} className={link}>
                Recepção {HOTEL.phones.reception.display}
              </a>
            </p>
            <p>
              <a href={WHATSAPP.reservations} {...ext} className={link}>
                WhatsApp {HOTEL.phones.reservations.display}
                <span className="sr-only"> (abre em nova aba)</span>
              </a>
            </p>
            <p>
              <a href={WHATSAPP.events} {...ext} className={link}>
                Eventos {HOTEL.phones.events.display}
                <span className="sr-only"> (abre em nova aba)</span>
              </a>
            </p>
            <p>
              <a href={`mailto:${HOTEL.email}`} className={link}>
                {HOTEL.email}
              </a>
            </p>
          </address>
        </div>

        <div className="lg:col-span-3">
          <h2 className="font-sans text-[0.95rem] font-semibold text-cal">Informações</h2>
          <ul className="mt-4 space-y-2.5">
            <li>
              <PoliciesButton className={`${link} text-left`} />
            </li>
            <li>
              <a href={HOTEL.links.booking} {...ext} className={link}>
                Reservas online<span className="sr-only"> (abre em nova aba)</span>
              </a>
            </li>
            <li>
              <a href={HOTEL.links.dayUse} {...ext} className={link}>
                Loja do Day Use<span className="sr-only"> (abre em nova aba)</span>
              </a>
            </li>
            <li>
              <a href={HOTEL.links.packages} {...ext} className={link}>
                Pacotes e feriados<span className="sr-only"> (abre em nova aba)</span>
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="shell mt-16 flex flex-col gap-2 border-t border-white/10 pt-6 text-[0.88rem] text-cal/60 md:flex-row md:justify-between">
        <p>
          © {new Date().getFullYear()} {HOTEL.legalName}. CNPJ {HOTEL.cnpj}.
        </p>
        <p>Fotos e informações: Hotel Água das Araras.</p>
      </div>
    </footer>
  );
}
