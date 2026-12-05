import type { fr } from '@/data/strings.fr';

/** The shipped locales. FR is primary and the fallback. */
export const Lang = { Fr: 'fr', En: 'en', Es: 'es', It: 'it' } as const;
export type TLang = (typeof Lang)[keyof typeof Lang];

export const LANGS: readonly TLang[] = Object.values(Lang);

/** Each language's own name (endonym) — shown as-is in every UI language. */
export const LANG_NAMES: Record<TLang, string> = { fr: 'Français', en: 'English', es: 'Español', it: 'Italiano' };

/** Each language's flag, shown beside its code in the language list. */
export const LANG_FLAGS: Record<TLang, string> = { fr: '🇫🇷', en: '🇬🇧', es: '🇪🇸', it: '🇮🇹' };

/** Every UI string key, derived from the FR dictionary: an unknown key is a compile error. */
export type TStringKey = keyof typeof fr;

/** Values injected into `{placeholder}` slots. */
export type TStringVars = Record<string, string | number>;
