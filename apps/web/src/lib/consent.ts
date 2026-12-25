import { api } from './api';
import { peek, useStored, write } from './storage';

/** Nothing is counted until the visitor says yes. "no" is remembered too, so we do not ask again. */
const NONE: { answer?: 'yes' | 'no'; visitor?: string } = {};
export const useConsent = () => useStored('sw_consent', NONE);
export const setConsent = (answer: 'yes' | 'no') => write('sw_consent', answer === 'yes' ? { answer, visitor: crypto.randomUUID() } : { answer });

export function countVisit(path: string, lang: string) {
  const { answer, visitor } = peek('sw_consent', NONE);
  if (answer !== 'yes' || !visitor || path.startsWith('/admin')) return;
  api('/analytics/visit', { body: { visitor, path, lang }, keepalive: true }).catch(() => {});
}
