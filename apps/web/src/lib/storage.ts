import { useSyncExternalStore } from 'react';

/** Small lists kept in this browser. Every read is checked, because people and extensions can change them. */
const cache = new Map<string, unknown>();
const listeners = new Set<() => void>();

function read<T>(key: string, fallback: T): T {
  if (cache.has(key)) return cache.get(key) as T;
  let value = fallback;
  try {
    const raw = localStorage.getItem(key);
    const parsed: unknown = raw ? JSON.parse(raw) : fallback;
    if (Array.isArray(parsed) === Array.isArray(fallback)) value = parsed as T;
  } catch {
    /* private mode or damaged value */
  }
  cache.set(key, value);
  return value;
}
export function write<T>(key: string, value: T) {
  cache.set(key, value);
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage is full or blocked; the value still works until the page closes */
  }
  listeners.forEach((l) => l());
}
if (typeof window !== 'undefined') window.addEventListener('storage', (e) => {
  if (e.key) cache.delete(e.key);
  else cache.clear();
  listeners.forEach((l) => l());
});
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};
export const peek = read;
export const useStored = <T,>(key: string, fallback: T): T => useSyncExternalStore(subscribe, () => read(key, fallback), () => fallback);

export interface MineEntry { token: string; manageToken: string; title: string; to?: string; at: string }
export interface RecentEntry { token: string; title: string; from: string; palette: string; scene: string; at: string }
export const MINE: MineEntry[] = [];
export const RECENT: RecentEntry[] = [];
export const rememberMine = (e: MineEntry) => write('sw_mine', [e, ...read('sw_mine', MINE).filter((x) => x.token !== e.token)].slice(0, 100));
export const forgetMine = (token: string) => write('sw_mine', read('sw_mine', MINE).filter((x) => x.token !== token));
export const rememberRecent = (e: RecentEntry) => write('sw_recent', [e, ...read('sw_recent', RECENT).filter((x) => x.token !== e.token)].slice(0, 12));
