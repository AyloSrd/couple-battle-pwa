import { describe, expect, it } from 'vitest';
import { fr } from './strings.fr';
import { en } from './strings.en';
import { es } from './strings.es';
import { it as italian } from './strings.it';

/** The difficulty step and the theme picker are gone: so are their 24 strings, and the deck-empty question no longer talks of themes. */

const DICTS = { fr, en, es, it: italian } as Record<string, Record<string, string>>;

const DIFF_KEYS = [
  'diff.easy.desc',
  'diff.easy.name',
  'diff.hard.desc',
  'diff.hard.name',
  'diff.medium.desc',
  'diff.medium.name',
  'diff.mix.desc',
  'diff.mix.name',
  'diff.title',
];
const THEME_NAMES = ['childhood', 'dreams', 'foodDrinks', 'goingOut', 'hobbies', 'homeDaily', 'loveIntimacy', 'money', 'personality', 'random', 'travel', 'workAmbition'];
const THEME_KEYS = THEME_NAMES.map((id) => `theme.${id}`);
const THEMES_KEYS = ['themes.hint', 'themes.intimacy.groupWarn', 'themes.title'];
const REMOVED = [...DIFF_KEYS, ...THEME_KEYS, ...THEMES_KEYS];

/** U+00A0 and U+202F, written as escapes so the file holds no irregular whitespace. */
const NO_BREAK_SPACE = new RegExp('[\\u00a0\\u202f]');

const DECK_EMPTY: Record<string, string> = {
  fr: 'Plus de questions inédites ! On repart sur tout le paquet ?',
  en: 'No unseen questions left! Reshuffle the whole deck?',
  es: '¡No quedan preguntas nuevas! ¿Volvemos a empezar con todo el mazo?',
  it: 'Niente più domande nuove! Ripartiamo con tutto il mazzo?',
};

describe('the strings of the removed screens', () => {
  it('count 24: 9 diff.*, 12 theme.*, 3 themes.*', () => {
    expect([DIFF_KEYS.length, THEME_KEYS.length, THEMES_KEYS.length, REMOVED.length]).toEqual([9, 12, 3, 24]);
  });

  it.each(Object.entries(DICTS))('%s has none of the 24 keys, and no diff.*, theme.* or themes.* key at all', (_lang, dict) => {
    expect(REMOVED.filter((key) => key in dict)).toEqual([]);
    expect(Object.keys(dict).filter((key) => /^(diff|themes?)\./.test(key))).toEqual([]);
  });

  it('the four languages still have the same key set', () => {
    for (const dict of Object.values(DICTS)) expect(Object.keys(dict).sort()).toEqual(Object.keys(fr).sort());
  });
});

describe('error.deckEmpty', () => {
  it.each(Object.entries(DECK_EMPTY))('%s: the exact text, no mention of themes', (lang, text) => {
    expect(DICTS[lang]!['error.deckEmpty']).toBe(text);
  });

  it('French uses no no-break space (no U+00A0, no U+202F) anywhere', () => {
    expect(Object.entries(fr).filter(([, value]) => NO_BREAK_SPACE.test(value)).map(([key]) => key)).toEqual([]);
  });
});
