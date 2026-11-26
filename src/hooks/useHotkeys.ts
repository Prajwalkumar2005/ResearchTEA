import { useEffect, useRef } from 'react';

type Handler = (e: KeyboardEvent) => void;

const isTyping = (el: EventTarget | null) =>
  el instanceof HTMLElement && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));

/**
 * Registers global shortcuts. Keys look like "mod+k", "/", "?".
 * "mod" means ⌘ on macOS and Ctrl elsewhere. Plain keys are ignored while typing.
 */
export function useHotkeys(map: Record<string, Handler>, enabled = true) {
  const ref = useRef(map);
  ref.current = map;

  useEffect(() => {
    if (!enabled) return;
    const onKey = (e: KeyboardEvent) => {
      for (const [combo, handler] of Object.entries(ref.current)) {
        const parts = combo.toLowerCase().split('+');
        const key = parts.pop()!;
        const needsMod = parts.includes('mod');
        const hasMod = e.metaKey || e.ctrlKey;
        if (needsMod !== hasMod) continue;
        if (!needsMod && isTyping(e.target)) continue;
        // Let a focused button handle its own Space/Enter activation.
        if ((key === ' ' || key === 'enter') && e.target instanceof HTMLButtonElement) continue;
        if (e.key.toLowerCase() === key) {
          e.preventDefault();
          handler(e);
          return;
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [enabled]);
}
