import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';

export type ButtonVariant = 'primary' | 'ghost' | 'light' | 'outline';

const base =
  'group/btn relative isolate inline-flex min-h-12 items-center justify-center gap-2.5 overflow-hidden rounded-full px-6 py-3 text-[0.98rem] font-semibold leading-none tracking-[0.005em] transition-[color,box-shadow,transform] duration-300 ease-[var(--ease-water)] active:scale-[0.98] disabled:opacity-60';

/* O preenchimento sobe como nível de água no hover/foco — microinteração ligada ao conceito. */
const fill =
  "before:absolute before:inset-0 before:-z-10 before:translate-y-[101%] before:rounded-[inherit] before:transition-transform before:duration-500 before:ease-[var(--ease-water)] hover:before:translate-y-0 focus-visible:before:translate-y-0 motion-reduce:before:transition-none";

const variants: Record<ButtonVariant, string> = {
  primary: `bg-arara text-white shadow-[0_10px_24px_-12px_rgb(200_61_23/0.8)] before:bg-arara-2 ${fill}`,
  ghost: `on-dark border border-white/45 text-white before:bg-white hover:text-tinta focus-visible:text-tinta ${fill}`,
  light: `bg-cal text-tinta before:bg-sol ${fill}`,
  outline: `border border-tinta/25 text-tinta before:bg-tinta hover:text-cal focus-visible:text-cal ${fill}`,
};

export function buttonClass(variant: ButtonVariant = 'primary', extra = '') {
  return `${base} ${variants[variant]} ${extra}`;
}

type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  variant?: ButtonVariant;
  external?: boolean;
  children: ReactNode;
};

export function ButtonLink({ variant = 'primary', external, className = '', children, ...rest }: LinkProps) {
  const ext = external ? { target: '_blank', rel: 'noopener noreferrer' } : {};
  return (
    <a className={buttonClass(variant, className)} {...ext} {...rest}>
      {children}
      {external ? <span className="sr-only"> (abre em nova aba)</span> : null}
    </a>
  );
}

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; children: ReactNode };

export function Button({ variant = 'primary', className = '', type = 'button', children, ...rest }: BtnProps) {
  return (
    <button type={type} className={buttonClass(variant, className)} {...rest}>
      {children}
    </button>
  );
}
