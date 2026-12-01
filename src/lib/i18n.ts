import en from '../i18n/en.json';
import hi from '../i18n/hi.json';
import mr from '../i18n/mr.json';

export type Locale = 'en' | 'hi' | 'mr';
export const LOCALES: Locale[] = ['en', 'hi', 'mr'];
export const DEFAULT_LOCALE: Locale = 'en';
export const LOCALE_NAMES: Record<Locale, string> = { en: 'EN', hi: 'हिंदी', mr: 'मराठी' };
/** Tags search engines expect in hreflang links. */
export const HREFLANG: Record<Locale, string> = { en: 'en-IN', hi: 'hi-IN', mr: 'mr-IN' };

const STRINGS: Record<Locale, Record<string, string>> = { en, hi, mr };

function filled(value: unknown): boolean {
  if (value === undefined || value === null) return false;
  if (typeof value === 'string') return value.trim() !== '';
  if (Array.isArray(value)) return value.length > 0;
  return true;
}

/** The value for this language; English when the translation is missing or blank. */
export function pick<T>(byLocale: Record<string, T> | undefined | null, locale: Locale): T | undefined {
  if (!byLocale) return undefined;
  return filled(byLocale[locale]) ? byLocale[locale] : byLocale[DEFAULT_LOCALE];
}

/** Address of a page in a language: url('hi', '/fares/') gives '/hi/fares/'. */
export function url(locale: Locale, path: string): string {
  const clean = '/' + path.replace(/^\/+|\/+$/g, '');
  const withSlash = clean === '/' ? '/' : clean + '/';
  return locale === DEFAULT_LOCALE ? withSlash : '/' + locale + withSlash;
}

/** Interface text. Falls back to English, then to the key itself. */
export function t(locale: Locale, key: string, vars: Record<string, string | number> = {}): string {
  const template = (filled(STRINGS[locale]?.[key]) ? STRINGS[locale][key] : STRINGS.en[key]) ?? key;
  return template.replace(/\{(\w+)\}/g, (whole, name) => (name in vars ? String(vars[name]) : whole));
}

/** Joins names the way a sentence would: "a, b and c". */
export function joinList(locale: Locale, items: string[]): string {
  if (items.length <= 1) return items.join('');
  return items.slice(0, -1).join(', ') + ' ' + t(locale, 'and') + ' ' + items[items.length - 1];
}

/** The `[...locale]` page parameter: undefined for English. */
export function localeParams() {
  return LOCALES.map((locale) => ({
    params: { locale: locale === DEFAULT_LOCALE ? undefined : locale },
    props: { locale },
  }));
}
