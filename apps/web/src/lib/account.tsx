import type { Account } from '@sendwish/shared';
import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api } from './api';
import { turnOffReminders } from './reminders';
import { peek, useStored, write } from './storage';

export type FavoriteKind = 'wish' | 'template';
interface Value {
  user: Account | null;
  ready: boolean;
  setUser(u: Account | null): void;
  signOut(): Promise<void>;
  isSaved(kind: FavoriteKind, ref: string): boolean;
  toggleSaved(kind: FavoriteKind, ref: string): void;
  saved: { wish: string[]; template: string[] };
}
const Context = createContext<Value | null>(null);
const EMPTY: string[] = [];
const KEYS = { wish: 'sw_saved_wishes', template: 'sw_saved_templates' } as const;

/** Favourites work without an account and move into it after signing in. */
export function AccountProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<Account | null>(null);
  const [ready, setReady] = useState(false);
  const wish = useStored(KEYS.wish, EMPTY);
  const template = useStored(KEYS.template, EMPTY);

  const merge = useCallback(async () => {
    const remote = await api<{ wishes: string[]; templates: string[] }>('/me/favorites');
    for (const [kind, list] of [['wish', remote.wishes], ['template', remote.templates]] as const) {
      const local = peek<string[]>(KEYS[kind], EMPTY);
      write(KEYS[kind], [...new Set([...local, ...list])]);
      for (const ref of local.filter((r) => !list.includes(r))) await api(`/me/favorites/${kind}/${ref}`, { method: 'PUT' }).catch(() => {});
    }
  }, []);
  const setUser = useCallback((u: Account | null) => {
    setUserState(u);
    setReady(true);
    if (u) merge().catch(() => {});
  }, [merge]);

  useEffect(() => {
    api<{ user: Account | null }>('/auth/me').then((r) => setUser(r.user), () => setReady(true));
  }, [setUser]);

  const value = useMemo<Value>(() => ({
    user, ready, setUser, saved: { wish, template },
    async signOut() {
      await turnOffReminders().catch(() => {});
      await api('/auth/signout', { method: 'POST' });
      // Someone else may use this device next. Private manage links stay, because losing them would mean losing control of a card.
      for (const k of ['sw_saved_wishes', 'sw_saved_templates', 'sw_recent']) write(k, []);
      setUserState(null);
    },
    isSaved: (kind, ref) => (kind === 'wish' ? wish : template).includes(ref),
    toggleSaved(kind, ref) {
      const list = peek<string[]>(KEYS[kind], EMPTY);
      const on = !list.includes(ref);
      write(KEYS[kind], on ? [ref, ...list].slice(0, 200) : list.filter((r) => r !== ref));
      if (user) api(`/me/favorites/${kind}/${ref}`, { method: on ? 'PUT' : 'DELETE' }).catch(() => {});
    },
  }), [user, ready, setUser, wish, template]);
  return <Context value={value}>{children}</Context>;
}
export function useAccount() {
  const c = use(Context);
  if (!c) throw new Error('AccountProvider is missing');
  return c;
}
