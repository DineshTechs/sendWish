import { api } from './api';
import { forgetGoogle } from './google';
import { peek, useStored, write } from './storage';

/** Nothing is counted until the visitor says yes. "no" is remembered too, so we do not ask again. */
interface Answer { answer?: 'yes' | 'no'; visitor?: string; /** The question named Google Analytics. An older yes does not cover it. */ google?: boolean }
const NONE: Answer = {};
export const useConsent = () => useStored('sw_consent', NONE);
/** Puts the question on the page again. */
export const askAgain = () => {
  forgetGoogle();
  write('sw_consent', NONE);
};
export const setConsent = (answer: 'yes' | 'no', google: boolean) => write<Answer>('sw_consent', answer === 'yes' ? { answer, visitor: peek('sw_consent', NONE).visitor ?? crypto.randomUUID(), ...(google ? { google } : {}) } : { answer });

export function countVisit(path: string, lang: string) {
  const { answer, visitor } = peek('sw_consent', NONE);
  if (answer !== 'yes' || !visitor || path.startsWith('/admin')) return;
  api('/analytics/visit', { body: { visitor, path, lang }, keepalive: true }).catch(() => {});
}
