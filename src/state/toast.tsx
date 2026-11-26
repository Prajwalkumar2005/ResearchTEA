import { createContext, use, useCallback, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Award, X } from 'lucide-react';

type Tone = 'default' | 'celebrate';
interface ToastItem {
  id: number;
  message: string;
  tone: Tone;
}
type ToastFn = (message: string, opts?: { tone?: Tone }) => void;

const ToastContext = createContext<ToastFn>(() => {});
export const useToast = () => use(ToastContext);

let nextId = 1;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const regionRef = useRef<HTMLDivElement>(null);

  // The region is a manual popover so it sits in the top layer, above dialogs.
  // Re-showing it after a toast is added lifts it above dialogs opened since.
  const lastCount = useRef(0);
  useLayoutEffect(() => {
    const el = regionRef.current;
    const grew = toasts.length > lastCount.current;
    lastCount.current = toasts.length;
    if (!el?.showPopover) return;
    const isOpen = el.matches(':popover-open');
    if (!toasts.length) {
      if (isOpen) el.hidePopover();
      return;
    }
    if (grew || !isOpen) {
      if (isOpen) el.hidePopover();
      el.showPopover();
    }
  }, [toasts]);

  useLayoutEffect(() => {
    const raise = () => {
      const el = regionRef.current;
      if (el?.matches(':popover-open')) {
        el.hidePopover();
        el.showPopover();
      }
    };
    window.addEventListener('rt:dialog-open', raise);
    return () => window.removeEventListener('rt:dialog-open', raise);
  }, []);

  const dismiss = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);

  const toast = useCallback<ToastFn>(
    (message, opts) => {
      const id = nextId++;
      setToasts((t) => [...t.slice(-2), { id, message, tone: opts?.tone ?? 'default' }]);
      setTimeout(() => dismiss(id), opts?.tone === 'celebrate' ? 4000 : 2600);
    },
    [dismiss],
  );

  return (
    <ToastContext value={toast}>
      {children}
      <div
        ref={regionRef}
        popover="manual"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 top-auto bottom-[calc(5rem+env(safe-area-inset-bottom))] m-0 hidden h-auto w-auto flex-col items-center gap-2 overflow-visible border-0 bg-transparent p-0 px-4 md:bottom-6 md:items-end md:px-6 [&:popover-open]:flex"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            className="pointer-events-auto flex max-w-sm animate-toast-in items-center gap-2.5 rounded-lg bg-ink py-1.5 pr-1.5 pl-3.5 text-sm text-paper shadow-lg"
          >
            {t.tone === 'celebrate' && <Award className="size-4 shrink-0 text-accent-soft" />}
            <span>{t.message}</span>
            <button onClick={() => dismiss(t.id)} className="ml-1 grid size-8 place-items-center rounded-md opacity-60 transition hover:opacity-100" aria-label="Dismiss">
              <X className="size-3.5" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext>
  );
}
