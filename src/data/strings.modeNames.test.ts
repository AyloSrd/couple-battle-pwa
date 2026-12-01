import { describe, expect, it } from 'vitest';
import { fr } from './strings.fr';
import { en } from './strings.en';
import { es } from './strings.es';
import { it as italian } from './strings.it';

/**
 * The names players read for the two modes. The mode ids `flash` (answer in secret, the other guesses) and `dilemma` (3, 2, 1, everyone points)
 * are stable code names; what the player reads is exchanged: `flash` is shown as "Dilemme" with a question mark, `dilemma` as "Flash" with a lightning bolt.
 * The 17 keys that carry a mode name are pinned in the four languages.
 */

const dicts = { fr, en, es, it: italian } as unknown as Record<'fr' | 'en' | 'es' | 'it', Record<string, string>>;
const codes = ['fr', 'en', 'es', 'it'] as const;
type Code = (typeof codes)[number];

const KEYS = [
  'guide.title.dilemma',
  'guide.title.flash',
  'guide.ultime.s1',
  'guide.ultime.s2',
  'howto.dilemma.name',
  'howto.dilemma.title',
  'howto.flash.name',
  'howto.flash.title',
  'howto.ultime.body',
  'intro.dilemma.title',
  'intro.flash.title',
  'intro.ultime.alt',
  'intro.ultime.step1',
  'mode.dilemma.name',
  'mode.flash.name',
  'results.stats.stage.dilemma',
  'results.stats.stage.flash',
] as const;

const EXPECTED: Record<Code, Record<(typeof KEYS)[number], string>> = {
  fr: {
    'guide.title.dilemma': 'Règles du Flash',
    'guide.title.flash': 'Règles du Dilemme',
    'guide.ultime.s1': 'Manches 1 & 2 : comme au Dilemme.',
    'guide.ultime.s2': 'Manche 3 : comme au Flash.',
    'howto.dilemma.name': 'Flash',
    'howto.dilemma.title': '⚡ Flash',
    'howto.flash.name': 'Dilemme',
    'howto.flash.title': '❓ Dilemme',
    'howto.ultime.body': 'Le combo complet : Dilemme + Flash + une finale en rafale pour couronner le meilleur duo.',
    'intro.dilemma.title': 'Comment on joue en Flash ?',
    'intro.flash.title': 'Comment on joue en Dilemme ?',
    'intro.ultime.alt': "Image : le programme de l'Ultime. Manches 1 et 2 en Dilemme, manche 3 en Flash, puis une finale en rafale où les autres jugent.",
    'intro.ultime.step1': 'Un mélange de Dilemme et de Flash.',
    'mode.dilemma.name': '⚡ Flash',
    'mode.flash.name': '❓ Dilemme',
    'results.stats.stage.dilemma': 'Flash',
    'results.stats.stage.flash': 'Dilemme',
  },
  en: {
    'guide.title.dilemma': 'Flash rules',
    'guide.title.flash': 'Dilemma rules',
    'guide.ultime.s1': 'Rounds 1 & 2: like Dilemma.',
    'guide.ultime.s2': 'Round 3: like Flash.',
    'howto.dilemma.name': 'Flash',
    'howto.dilemma.title': '⚡ Flash',
    'howto.flash.name': 'Dilemma',
    'howto.flash.title': '❓ Dilemma',
    'howto.ultime.body': 'The full combo: Dilemma + Flash + a rapid-fire finale to crown the best duo.',
    'intro.dilemma.title': 'How do you play Flash?',
    'intro.flash.title': 'How do you play Dilemma?',
    'intro.ultime.alt': 'Picture: the Ultimate programme. Rounds 1 and 2 are Dilemma, round 3 is Flash, then a rapid-fire finale judged by the others.',
    'intro.ultime.step1': 'A mix of Dilemma and Flash.',
    'mode.dilemma.name': '⚡ Flash',
    'mode.flash.name': '❓ Dilemma',
    'results.stats.stage.dilemma': 'Flash',
    'results.stats.stage.flash': 'Dilemma',
  },
  es: {
    'guide.title.dilemma': 'Reglas del Flash',
    'guide.title.flash': 'Reglas del Dilema',
    'guide.ultime.s1': 'Rondas 1 y 2: como en el Dilema.',
    'guide.ultime.s2': 'Ronda 3: como en el Flash.',
    'howto.dilemma.name': 'Flash',
    'howto.dilemma.title': '⚡ Flash',
    'howto.flash.name': 'Dilema',
    'howto.flash.title': '❓ Dilema',
    'howto.ultime.body': 'El combo completo: Dilema + Flash + una final en ráfaga para coronar al mejor dúo.',
    'intro.dilemma.title': '¿Cómo se juega a Flash?',
    'intro.flash.title': '¿Cómo se juega a Dilema?',
    'intro.ultime.alt': 'Imagen: el programa del Definitivo. Rondas 1 y 2 en Dilema, ronda 3 en Flash, y después una final en ráfaga que juzga el resto.',
    'intro.ultime.step1': 'Una mezcla de Dilema y Flash.',
    'mode.dilemma.name': '⚡ Flash',
    'mode.flash.name': '❓ Dilema',
    'results.stats.stage.dilemma': 'Flash',
    'results.stats.stage.flash': 'Dilema',
  },
  it: {
    'guide.title.dilemma': 'Regole del Flash',
    'guide.title.flash': 'Regole del Dilemma',
    'guide.ultime.s1': 'Round 1 e 2: come al Dilemma.',
    'guide.ultime.s2': 'Round 3: come al Flash.',
    'howto.dilemma.name': 'Flash',
    'howto.dilemma.title': '⚡ Flash',
    'howto.flash.name': 'Dilemma',
    'howto.flash.title': '❓ Dilemma',
    'howto.ultime.body': 'Il combo completo: Dilemma + Flash + una finale a raffica per incoronare il miglior duo.',
    'intro.dilemma.title': 'Come si gioca a Flash?',
    'intro.flash.title': 'Come si gioca a Dilemma?',
    'intro.ultime.alt': 'Immagine: il programma del Definitivo. Round 1 e 2 in Dilemma, round 3 in Flash, poi una finale a raffica giudicata dagli altri.',
    'intro.ultime.step1': 'Un mix di Dilemma e Flash.',
    'mode.dilemma.name': '⚡ Flash',
    'mode.flash.name': '❓ Dilemma',
    'results.stats.stage.dilemma': 'Flash',
    'results.stats.stage.flash': 'Dilemma',
  },
};

describe('mode names: the 17 keys, in four languages', () => {
  it.each(codes)('%s: exact text', (code) => {
    for (const key of KEYS) expect(dicts[code][key], `${code} ${key}`).toBe(EXPECTED[code][key]);
  });

  it.each(codes)('%s: the Ultimate alt text lists the names in the new order only', (code) => {
    const alt = dicts[code]['intro.ultime.alt']!;
    const first = alt.search(/Dilem/);
    const second = alt.search(/Flash/);
    expect(first).toBeGreaterThan(-1);
    expect(second).toBeGreaterThan(first);
  });
});

describe('mode names: the emoji', () => {
  const NAME_KEYS = ['howto.dilemma.title', 'howto.flash.title', 'howto.ultime.title', 'mode.dilemma.name', 'mode.flash.name', 'mode.ultime.name'];
  const POINTING_HAND = String.fromCodePoint(0x1f449);
  const QUESTION_MARK = String.fromCodePoint(0x2753);
  const BOLT = String.fromCodePoint(0x26a1);

  it.each(codes)('%s: no howto.*.title or mode.*.name holds the pointing hand', (code) => {
    for (const key of NAME_KEYS) expect(dicts[code][key], `${code} ${key}`).not.toContain(POINTING_HAND);
  });

  it.each(codes)('%s: the question mark is the red one, followed by one plain space; the bolt keeps its place', (code) => {
    for (const key of ['howto.flash.title', 'mode.flash.name']) expect(dicts[code][key]!.startsWith(QUESTION_MARK + ' '), `${code} ${key}`).toBe(true);
    for (const key of ['howto.dilemma.title', 'mode.dilemma.name']) expect(dicts[code][key]!.startsWith(BOLT + ' '), `${code} ${key}`).toBe(true);
  });
});
