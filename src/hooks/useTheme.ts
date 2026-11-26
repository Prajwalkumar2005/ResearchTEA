import { useEffect, useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';
import type { ThemePreference } from '../types';

const query = '(prefers-color-scheme: dark)';
const subscribe = (cb: () => void) => {
  const mq = matchMedia(query);
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
};
const getSystemDark = () => matchMedia(query).matches;

/** Applies the theme to <html> and returns whether dark mode is active. */
export function useTheme(pref: ThemePreference): boolean {
  const systemDark = useSyncExternalStore(subscribe, getSystemDark, () => false);
  const dark = pref === 'dark' || (pref === 'system' && systemDark);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  return dark;
}

/** Runs a state update inside a View Transition when the browser supports it. */
export function withViewTransition(update: () => void) {
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    update();
    return;
  }
  document.startViewTransition(() => flushSync(update));
}
