import { useId, useRef, type ReactNode } from 'react';

interface PopoverProps {
  trigger: (props: { popoverTarget: string; ref: React.Ref<HTMLButtonElement> }) => ReactNode;
  children: (close: () => void) => ReactNode;
  align?: 'start' | 'end';
  className?: string;
}

/**
 * Menu built on the native Popover API: light-dismiss, Esc and top-layer
 * rendering come from the browser. We only position it under its trigger.
 */
export function Popover({ trigger, children, align = 'end', className = '' }: PopoverProps) {
  const id = useId();
  const btn = useRef<HTMLButtonElement>(null);
  const pop = useRef<HTMLDivElement>(null);

  const place = () => {
    const b = btn.current?.getBoundingClientRect();
    const p = pop.current;
    if (!b || !p) return;
    p.style.top = `${b.bottom + 8}px`;
    if (align === 'end') {
      p.style.left = 'auto';
      p.style.right = `${Math.max(8, window.innerWidth - b.right)}px`;
    } else {
      p.style.right = 'auto';
      p.style.left = `${Math.max(8, b.left)}px`;
    }
  };

  return (
    <>
      {trigger({ popoverTarget: id, ref: btn })}
      <div
        ref={pop}
        id={id}
        popover="auto"
        onBeforeToggle={(e) => {
          if ((e as unknown as ToggleEvent).newState === 'open') place();
        }}
        className={`fixed m-0 min-w-44 rounded-lg border border-line bg-surface p-1 text-sm text-ink shadow-lg ${className}`}
      >
        {children(() => pop.current?.hidePopover())}
      </div>
    </>
  );
}
