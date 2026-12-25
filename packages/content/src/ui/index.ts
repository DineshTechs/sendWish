import { en, type UiKey } from './en';
import { PHRASES } from './phrases';
import { regional } from './regional';

export type { UiKey };
/** Short names ("nav.home") for fixed places, and whole English phrases for everything else. Missing keys fall back to English. Everything except English awaits review by a native speaker. */
export const UI: Record<string, Partial<Record<UiKey, string>> & Record<string, string | undefined>> = { en, ...Object.fromEntries(Object.entries(regional).map(([lang, strings]) => [lang, { ...PHRASES[lang], ...strings }])) };

export function translate(lang: string, key: UiKey, vars: Record<string, string | number> = {}, overrides?: Partial<Record<string, string>>): string {
  const text = overrides?.[key] ?? UI[lang]?.[key] ?? en[key];
  return text.replace(/\{(\w+)\}/g, (_, name: string) => String(vars[name] ?? ''));
}
