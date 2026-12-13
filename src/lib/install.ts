/// <reference types="vite/client" />
import { useSyncExternalStore } from 'react';

/**
 * Install as an app (PWA).
 * - Chrome / Edge / Android: the browser offers install through `beforeinstallprompt`; the site shows its own button for it.
 * - iPhone / iPad Safari has no such event: the button shows how to add it from the share menu instead.
 * The offline worker (sw.js) is written at build time by vite.config.ts and only runs on the built site.
 */
interface InstallEvent extends Event { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> }

let deferred: InstallEvent | null = null;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

export const isStandalone = () =>
  window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
export const isIOS = () =>
  /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

/** Call once, before React starts, so an early install event is not missed. */
export function initInstall() {
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e as InstallEvent; emit(); });
  window.addEventListener('appinstalled', () => { deferred = null; emit(); });
  if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    window.addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(() => { /* offline copy is a bonus */ }); });
  }
}

const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };

/** 'prompt': the browser can install it now; 'ios': show the share-menu hint; null: nothing to show. */
export function useInstall(): 'prompt' | 'ios' | null {
  return useSyncExternalStore(subscribe, () => {
    if (isStandalone()) return null;
    if (deferred) return 'prompt';
    return isIOS() ? 'ios' : null;
  }, () => null);
}

export async function promptInstall() {
  const e = deferred; if (!e) return;
  await e.prompt();
  try { await e.userChoice; } catch { /* ignore */ }
  deferred = null; emit();
}
