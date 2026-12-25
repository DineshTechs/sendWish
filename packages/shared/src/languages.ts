/** Month names in calendar addresses. */
export const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];

export interface LanguageInfo {
  code: string;
  name: string;
  nativeName: string;
  dir: 'ltr' | 'rtl';
  /** Font family that covers the script. */
  font: string;
  /** Line-height multiplier; Nastaliq needs far more room than Latin. */
  leading: number;
}

/** Add a language here, add its interface strings in packages/content/src/ui, and enable it in the admin app. */
export const LANGUAGES: LanguageInfo[] = [
  { code: 'en', name: 'English', nativeName: 'English', dir: 'ltr', font: 'Mukta', leading: 1.5 },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', dir: 'ltr', font: 'Mukta', leading: 1.6 },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', dir: 'ltr', font: 'Noto Sans Bengali', leading: 1.65 },
  { code: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', dir: 'ltr', font: 'Noto Sans Gurmukhi', leading: 1.65 },
  { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી', dir: 'ltr', font: 'Noto Sans Gujarati', leading: 1.65 },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी', dir: 'ltr', font: 'Mukta', leading: 1.6 },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', dir: 'ltr', font: 'Noto Sans Tamil', leading: 1.7 },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', dir: 'ltr', font: 'Noto Sans Telugu', leading: 1.75 },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', dir: 'ltr', font: 'Noto Sans Kannada', leading: 1.7 },
  { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം', dir: 'ltr', font: 'Noto Sans Malayalam', leading: 1.75 },
  { code: 'or', name: 'Odia', nativeName: 'ଓଡ଼ିଆ', dir: 'ltr', font: 'Noto Sans Oriya', leading: 1.7 },
  { code: 'ur', name: 'Urdu', nativeName: 'اردو', dir: 'rtl', font: 'Noto Nastaliq Urdu', leading: 2.3 },
];

export const LANGUAGE_CODES = LANGUAGES.map((l) => l.code);
export const languageInfo = (code: string) => LANGUAGES.find((l) => l.code === code) ?? LANGUAGES[0]!;

/** Splits "/hi/festivals/diwali" into the language and the plain path. */
export function splitLang(pathname: string): { lang: string; path: string } {
  const [, first = '', ...rest] = pathname.split('/');
  if (first !== 'en' && LANGUAGE_CODES.includes(first)) return { lang: first, path: `/${rest.join('/')}` };
  return { lang: 'en', path: pathname };
}
export const withLang = (path: string, lang: string) => (lang === 'en' ? path : `/${lang}${path === '/' ? '' : path}`);
