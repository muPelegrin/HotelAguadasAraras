'use client';

import { useId, useState, type FormEvent } from 'react';
import { useHydrated } from '@/hooks/useMotionPrefs';
import { addDays, buildOmnibeesUrl, MAX_CHILD_AGE, normalizeStay, toIso } from '@/lib/booking';
import { buttonClass } from './Button';

type Props = {
  layout: 'dialog' | 'bar';
  initialAdults?: number;
  onSubmitted?: () => void;
};

const ADULTS = Array.from({ length: 10 }, (_, i) => i + 1);
const CHILDREN = Array.from({ length: 7 }, (_, i) => i);
const AGES = Array.from({ length: MAX_CHILD_AGE + 1 }, (_, i) => i);

const field =
  'w-full min-h-12 rounded-xl border px-3.5 text-[1rem] text-tinta outline-none transition-colors focus-visible:outline-3 focus-visible:outline-offset-2';

/**
 * Formulário de reserva ligado ao motor oficial (Omnibees). Não mostra preço nem disponibilidade:
 * monta a URL com os parâmetros aceitos pela plataforma e abre em nova aba.
 */
export function BookingForm({ layout, initialAdults = 2, onSubmitted }: Props) {
  const id = useId();
  // Datas dependem do relógio do visitante: só existem no navegador (o HTML é gerado no build).
  const hydrated = useHydrated();
  const today = hydrated ? toIso(new Date()) : '';
  const [pickedIn, setCheckIn] = useState('');
  const [pickedOut, setCheckOut] = useState('');
  const checkIn = pickedIn || (today ? addDays(today, 1) : '');
  const checkOut = pickedOut || (today ? addDays(today, 2) : '');
  const [adults, setAdults] = useState(initialAdults);
  const [ages, setAges] = useState<string[]>([]);
  const [promo, setPromo] = useState('');

  const setChildren = (n: number) => setAges((prev) => Array.from({ length: n }, (_, i) => prev[i] ?? ''));

  const onCheckIn = (value: string) => {
    setCheckIn(value);
    if (value && (!checkOut || checkOut <= value)) setCheckOut(addDays(value, 1));
  };

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const stay = normalizeStay(checkIn, checkOut, today || toIso(new Date()));
    const url = buildOmnibeesUrl({
      ...stay,
      adults,
      childrenAges: ages.map((a) => Number(a)),
      promoCode: promo,
    });
    window.open(url, '_blank', 'noopener');
    onSubmitted?.();
  };

  const isBar = layout === 'bar';
  const label = isBar ? 'mb-1.5 block text-[0.8rem] font-medium text-white/80' : 'mb-1.5 block text-[0.88rem] font-medium text-tinta-2';
  const control = isBar
    ? `${field} border-white/20 bg-white/95 focus-visible:outline-sol`
    : `${field} border-tinta/15 bg-white focus-visible:outline-piscina`;

  return (
    <form onSubmit={submit} className={isBar ? 'on-dark' : ''} aria-describedby={`${id}-note`}>
      <div className={isBar ? 'grid grid-cols-2 gap-3 md:grid-cols-[1.15fr_1.15fr_0.8fr_0.8fr_auto] md:items-end' : 'grid grid-cols-2 gap-4'}>
        <div>
          <label htmlFor={`${id}-in`} className={label}>
            Check-in
          </label>
          <input
            id={`${id}-in`}
            type="date"
            required
            min={today || undefined}
            value={checkIn}
            onChange={(e) => onCheckIn(e.target.value)}
            className={control}
          />
        </div>
        <div>
          <label htmlFor={`${id}-out`} className={label}>
            Check-out
          </label>
          <input
            id={`${id}-out`}
            type="date"
            required
            min={checkIn ? addDays(checkIn, 1) : undefined}
            value={checkOut}
            onChange={(e) => setCheckOut(e.target.value)}
            className={control}
          />
        </div>
        <div>
          <label htmlFor={`${id}-ad`} className={label}>
            Adultos
          </label>
          <select id={`${id}-ad`} value={adults} onChange={(e) => setAdults(Number(e.target.value))} className={control}>
            {ADULTS.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={`${id}-ch`} className={label}>
            Crianças
          </label>
          <select id={`${id}-ch`} value={ages.length} onChange={(e) => setChildren(Number(e.target.value))} className={control}>
            {CHILDREN.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>

        {isBar ? (
          <button type="submit" className={buttonClass('primary', 'col-span-2 md:col-span-1 md:min-h-12')}>
            Ver disponibilidade
          </button>
        ) : null}

        {ages.length > 0 ? (
          <fieldset className={`col-span-2 ${isBar ? 'md:col-span-5' : ''}`}>
            <legend className={`${label} mb-2`}>Idade de cada criança na data da viagem (0 a 12 anos)</legend>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {ages.map((age, i) => (
                <div key={i}>
                  <label htmlFor={`${id}-age-${i}`} className="sr-only">
                    Idade da criança {i + 1}
                  </label>
                  <select
                    id={`${id}-age-${i}`}
                    required
                    value={age}
                    onChange={(e) => setAges((prev) => prev.map((a, j) => (j === i ? e.target.value : a)))}
                    className={control}
                  >
                    <option value="">Criança {i + 1}: idade</option>
                    {AGES.map((a) => (
                      <option key={a} value={a}>
                        {a === 0 ? 'Menos de 1 ano' : a === 1 ? '1 ano' : `${a} anos`}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </fieldset>
        ) : null}

        {!isBar ? (
          <div className="col-span-2">
            <label htmlFor={`${id}-code`} className={label}>
              Cupom (opcional)
            </label>
            <input
              id={`${id}-code`}
              type="text"
              autoComplete="off"
              value={promo}
              onChange={(e) => setPromo(e.target.value)}
              className={control}
            />
          </div>
        ) : null}
      </div>

      {!isBar ? (
        <button type="submit" className={buttonClass('primary', 'mt-6 w-full')}>
          Ver disponibilidade
        </button>
      ) : null}
      <p id={`${id}-note`} className={isBar ? 'mt-3 text-[0.82rem] text-white/75' : 'mt-3 text-[0.88rem] text-tinta-2'}>
        Tarifas e disponibilidade aparecem no motor de reservas oficial do hotel, em uma nova aba.
      </p>
    </form>
  );
}
