import { useEffect, useRef, type ReactNode } from 'react';

interface DialogProps {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  /** center: modal card, sheet: right-side panel, top: command palette, full: the whole screen */
  variant?: 'center' | 'sheet' | 'top' | 'full';
  className?: string;
  label: string;
}

const VARIANTS = {
  center:
    'mx-auto mt-auto mb-0 w-full max-w-4xl max-h-[94dvh] rounded-t-xl sm:my-auto sm:w-[calc(100%-2rem)] sm:max-h-[90dvh] sm:rounded-xl',
  sheet: 'rt-sheet ml-auto mr-0 my-0 h-dvh max-h-dvh w-full max-w-md',
  top: 'mx-auto mt-[12vh] mb-auto w-[calc(100%-2rem)] max-w-xl max-h-[70dvh] rounded-xl',
  full: 'm-0 h-dvh max-h-dvh w-screen max-w-none rounded-none border-0',
};

/**
 * Thin wrapper over the native <dialog>: focus trap, Esc-to-close, top layer and
 * inert background come from the platform. Click on the backdrop closes it.
 */
export function Dialog({ open, onClose, children, variant = 'center', className = '', label }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const downOnBackdrop = useRef(false);
  const openRef = useRef(open);
  openRef.current = open;

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      // Prefer a marked element over the platform default (first focusable).
      d.querySelector<HTMLElement>('[data-autofocus]')?.focus();
      // Let the toast region re-enter the top layer above this dialog.
      window.dispatchEvent(new Event('rt:dialog-open'));
    }
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      onClose={(e) => {
        // React bubbles close and cancel up from a dialog nested inside this one. Ignore those.
        if (e.target !== e.currentTarget) return;
        // Only report closes the platform started (e.g. form method=dialog);
        // closes we triggered from the `open` prop are already known upstream.
        if (openRef.current) onClose();
      }}
      onCancel={(e) => {
        if (e.target !== e.currentTarget) return;
        e.preventDefault();
        onClose();
      }}
      onPointerDown={(e) => {
        downOnBackdrop.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        if (downOnBackdrop.current && e.target === e.currentTarget) onClose();
      }}
      className={`rt-dialog overflow-hidden border border-line bg-surface p-0 text-ink shadow-2xl backdrop:bg-transparent ${VARIANTS[variant]} ${className}`}
    >
      {children}
    </dialog>
  );
}
