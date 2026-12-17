'use client';

import { useEffect, useRef, type ReactNode } from 'react';

type DialogProps = {
  open: boolean;
  onClose: () => void;
  /** id do título visível, ou use `label`. */
  labelledBy?: string;
  label?: string;
  variant?: 'center' | 'full' | 'media';
  className?: string;
  children: ReactNode;
};

/**
 * Diálogo modal sobre o <dialog> nativo: foco preso e fundo inerte pelo navegador, Esc fecha,
 * clique no fundo fecha e o foco volta ao elemento que abriu.
 */
export function Dialog({ open, onClose, labelledBy, label, variant = 'center', className = '', children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      returnFocus.current = document.activeElement as HTMLElement | null;
      dialog.showModal();
      document.documentElement.dataset.modal = 'open';
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const handleClose = () => {
      delete document.documentElement.dataset.modal;
      const target = returnFocus.current;
      if (target && document.contains(target)) target.focus({ preventScroll: true });
      onClose();
    };
    dialog.addEventListener('close', handleClose);
    return () => dialog.removeEventListener('close', handleClose);
  }, [onClose]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={labelledBy}
      aria-label={labelledBy ? undefined : label}
      data-variant={variant}
      className={`site-dialog ${className}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) ref.current?.close();
      }}
    >
      {children}
    </dialog>
  );
}
