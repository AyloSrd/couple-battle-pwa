import { describe, expect, it } from 'vitest';
import { fr } from './strings.fr';
import { en } from './strings.en';
import { es } from './strings.es';
import { it as italian } from './strings.it';

/**
 * "Intro" screen (Flash, Dilemma and Ultime storyboards): the titles, the steps, the pictures' alt texts, the questions, the Flash guesses and answers,
 * the vote chips, the card label and the Ultime programme (37 keys). The 37 texts are pinned verbatim in four languages, then the wording and hygiene
 * rules run over EVERY `intro.*` string.
 */

const dicts = { fr, en, es, it: italian } as unknown as Record<'fr' | 'en' | 'es' | 'it', Record<string, string>>;
const codes = ['fr', 'en', 'es', 'it'] as const;

const NEW_KEYS = [
  'intro.dilemma.alt',
  'intro.dilemma.q',
  'intro.dilemma.step1',
  'intro.dilemma.step2',
  'intro.dilemma.step3',
  'intro.dilemma.step4',
  'intro.dilemma.title',
  'intro.flash.alt',
  'intro.flash.answer1',
  'intro.flash.answer2',
  'intro.flash.guess1',
  'intro.flash.guess2',
  'intro.flash.q1',
  'intro.flash.q2',
  'intro.flash.step1',
  'intro.flash.step2',
  'intro.flash.step3',
  'intro.flash.step4',
  'intro.flash.step5',
  'intro.flash.title',
  'intro.question',
  'intro.step.next',
  'intro.step.prev',
  'intro.ultime.alt',
  'intro.ultime.final',
  'intro.ultime.r1',
  'intro.ultime.r2',
  'intro.ultime.r3',
  'intro.ultime.r4',
  'intro.ultime.rapid',
  'intro.ultime.round',
  'intro.ultime.step1',
  'intro.ultime.step2',
  'intro.ultime.title',
  'intro.vote.close',
  'intro.vote.exact',
  'intro.vote.miss',
] as const;

const EXPECTED: Record<(typeof codes)[number], Record<(typeof NEW_KEYS)[number], string>> = {
  fr: {
    'intro.dilemma.alt': "Animation : une question sur le couple s'affiche pour tout le monde. Après 3, 2, 1, chacun pointe quelqu'un en même temps. Couple 1 : Scarlett et Dave pointent tous les deux Dave, match, plus 1. Couple 2 : Hazel pointe Pip et Pip pointe Hazel, raté.",
    'intro.dilemma.q': 'Qui de vous deux finit toujours le chocolat ?',
    'intro.dilemma.step1': 'Une question sur vous deux, pour tout le monde.',
    'intro.dilemma.step2': '3, 2, 1… chacun pointe soi-même ou son duo, en même temps.',
    'intro.dilemma.step3': 'Un couple à la fois. Même personne pointée = 1 point.',
    'intro.dilemma.step4': 'Question suivante. Le duo le plus synchro gagne 👑',
    'intro.dilemma.title': 'Comment on joue en Flash ?',
    'intro.flash.alt': 'Animation : deux couples se séparent, une personne de chaque côté. Côté A, Scarlett puis Hazel lisent la question sur le téléphone et répondent en secret. Le téléphone passe côté B : Dave devine la réponse de Scarlett, exact, plus 2. Pip devine celle de Hazel, presque, plus 1.',
    'intro.flash.answer1': 'Des amandes',
    'intro.flash.answer2': 'Du chocolat noir',
    'intro.flash.guess1': '« Des amandes ! »',
    'intro.flash.guess2': '« Du chocolat ? »',
    'intro.flash.q1': 'Ton snack préféré ?',
    'intro.flash.q2': 'Plage ou montagne ?',
    'intro.flash.step1': 'Chaque couple se sépare, un de chaque côté.',
    'intro.flash.step2': 'Côté A : chacun lit la question et répond en secret, à tour de rôle.',
    'intro.flash.step3': "Le téléphone passe de l'autre côté.",
    'intro.flash.step4': 'Côté B : chacun devine la réponse de son duo. Tout le monde juge !',
    'intro.flash.step5': 'Manche 2 : on échange les rôles. Le duo le plus synchro gagne 👑',
    'intro.flash.title': 'Comment on joue en Dilemme ?',
    'intro.question': 'Question {n}',
    'intro.step.next': 'Étape suivante',
    'intro.step.prev': 'Étape précédente',
    'intro.ultime.alt': "Image : le programme de l'Ultime. Manches 1 et 2 en Dilemme, manche 3 en Flash, puis une finale en rafale où les autres jugent.",
    'intro.ultime.final': 'Finale',
    'intro.ultime.r1': "L'un répond, son duo devine",
    'intro.ultime.r2': 'On échange les rôles',
    'intro.ultime.r3': '3, 2, 1… on pointe',
    'intro.ultime.r4': 'Les autres jugent 💖 ou 💀',
    'intro.ultime.rapid': 'En rafale',
    'intro.ultime.round': 'Manche {n}',
    'intro.ultime.step1': 'Un mélange de Dilemme et de Flash.',
    'intro.ultime.step2': 'Trois manches, puis une finale en rafale 👑',
    'intro.ultime.title': 'Comment on joue en Ultime ?',
    'intro.vote.close': 'Presque +1',
    'intro.vote.exact': 'Exact +2',
    'intro.vote.miss': 'Raté 0',
  },
  en: {
    'intro.dilemma.alt': 'Animation: a question about the couple appears for everyone. After 3, 2, 1, everyone points at someone at the same time. Couple 1: Scarlett and Dave both point at Dave, match, plus 1. Couple 2: Hazel points at Pip and Pip points at Hazel, missed.',
    'intro.dilemma.q': 'Which of you two always finishes the chocolate?',
    'intro.dilemma.step1': 'A question about the two of you, for everyone.',
    'intro.dilemma.step2': '3, 2, 1… everyone points at themselves or their partner, at the same time.',
    'intro.dilemma.step3': 'One couple at a time. Same person pointed at = 1 point.',
    'intro.dilemma.step4': 'Next question! The most in-sync duo wins 👑',
    'intro.dilemma.title': 'How do you play Flash?',
    'intro.flash.alt': "Animation: two couples split up, one person on each side. On side A, Scarlett then Hazel read the question on the phone and answer in secret. The phone goes to side B: Dave guesses Scarlett's answer, exact, plus 2. Pip guesses Hazel's, close, plus 1.",
    'intro.flash.answer1': 'Almonds',
    'intro.flash.answer2': 'Dark chocolate',
    'intro.flash.guess1': '“Almonds!”',
    'intro.flash.guess2': '“Chocolate?”',
    'intro.flash.q1': 'Your favourite snack?',
    'intro.flash.q2': 'Beach or mountains?',
    'intro.flash.step1': 'Each couple splits up: one on each side.',
    'intro.flash.step2': 'Side A: each one reads the question and answers in secret, one at a time.',
    'intro.flash.step3': 'The phone goes to the other side.',
    'intro.flash.step4': "Side B: each one guesses their partner's answer. Everybody judges!",
    'intro.flash.step5': 'Round 2: swap roles. The most in-sync duo wins 👑',
    'intro.flash.title': 'How do you play Dilemma?',
    'intro.question': 'Question {n}',
    'intro.step.next': 'Next step',
    'intro.step.prev': 'Previous step',
    'intro.ultime.alt': 'Picture: the Ultimate programme. Rounds 1 and 2 are Dilemma, round 3 is Flash, then a rapid-fire finale judged by the others.',
    'intro.ultime.final': 'Finale',
    'intro.ultime.r1': 'One answers, their partner guesses',
    'intro.ultime.r2': 'Swap roles',
    'intro.ultime.r3': '3, 2, 1… point',
    'intro.ultime.r4': 'The others judge 💖 or 💀',
    'intro.ultime.rapid': 'Rapid-fire',
    'intro.ultime.round': 'Round {n}',
    'intro.ultime.step1': 'A mix of Dilemma and Flash.',
    'intro.ultime.step2': 'Three rounds, then a rapid-fire finale 👑',
    'intro.ultime.title': 'How do you play Ultimate?',
    'intro.vote.close': 'Close +1',
    'intro.vote.exact': 'Exact +2',
    'intro.vote.miss': 'Missed 0',
  },
  es: {
    'intro.dilemma.alt': 'Animación: aparece una pregunta sobre la pareja para todo el mundo. Tras 3, 2, 1, cada uno señala a alguien a la vez. Pareja 1: Scarlett y Dave señalan los dos a Dave, match, más 1. Pareja 2: Hazel señala a Pip y Pip señala a Hazel, fallo.',
    'intro.dilemma.q': '¿Quién de los dos se acaba siempre el chocolate?',
    'intro.dilemma.step1': 'Una pregunta sobre los dos, para todo el mundo.',
    'intro.dilemma.step2': '3, 2, 1… cada uno se señala a sí mismo o a su pareja, a la vez.',
    'intro.dilemma.step3': 'Una pareja cada vez. Misma persona señalada = 1 punto.',
    'intro.dilemma.step4': '¡Siguiente pregunta! Gana el dúo más sincronizado 👑',
    'intro.dilemma.title': '¿Cómo se juega a Flash?',
    'intro.flash.alt': 'Animación: dos parejas se separan, una persona a cada lado. En el lado A, Scarlett y luego Hazel leen la pregunta en el teléfono y responden en secreto. El teléfono pasa al lado B: Dave adivina la respuesta de Scarlett, exacto, más 2. Pip adivina la de Hazel, casi, más 1.',
    'intro.flash.answer1': 'Almendras',
    'intro.flash.answer2': 'Chocolate negro',
    'intro.flash.guess1': '«¡Almendras!»',
    'intro.flash.guess2': '«¿Chocolate?»',
    'intro.flash.q1': '¿Tu snack favorito?',
    'intro.flash.q2': '¿Playa o montaña?',
    'intro.flash.step1': 'Cada pareja se separa: uno a cada lado.',
    'intro.flash.step2': 'Lado A: cada uno lee la pregunta y responde en secreto, por turnos.',
    'intro.flash.step3': 'El teléfono pasa al otro lado.',
    'intro.flash.step4': 'Lado B: cada uno adivina la respuesta de su pareja. ¡Todos juzgan!',
    'intro.flash.step5': 'Ronda 2: se cambian los papeles. Gana el dúo más sincronizado 👑',
    'intro.flash.title': '¿Cómo se juega a Dilema?',
    'intro.question': 'Pregunta {n}',
    'intro.step.next': 'Paso siguiente',
    'intro.step.prev': 'Paso anterior',
    'intro.ultime.alt': 'Imagen: el programa del Definitivo. Rondas 1 y 2 en Dilema, ronda 3 en Flash, y después una final en ráfaga que juzga el resto.',
    'intro.ultime.final': 'Final',
    'intro.ultime.r1': 'Uno responde, su pareja adivina',
    'intro.ultime.r2': 'Se cambian los papeles',
    'intro.ultime.r3': '3, 2, 1… a señalar',
    'intro.ultime.r4': 'El resto juzga 💖 o 💀',
    'intro.ultime.rapid': 'En ráfaga',
    'intro.ultime.round': 'Ronda {n}',
    'intro.ultime.step1': 'Una mezcla de Dilema y Flash.',
    'intro.ultime.step2': 'Tres rondas y una final en ráfaga 👑',
    'intro.ultime.title': '¿Cómo se juega a Definitivo?',
    'intro.vote.close': 'Casi +1',
    'intro.vote.exact': 'Exacto +2',
    'intro.vote.miss': 'Fallo 0',
  },
  it: {
    'intro.dilemma.alt': 'Animazione: una domanda sulla coppia appare per tutti. Dopo 3, 2, 1, ognuno indica qualcuno nello stesso momento. Coppia 1: Scarlett e Dave indicano tutti e due Dave, match, più 1. Coppia 2: Hazel indica Pip e Pip indica Hazel, mancato.',
    'intro.dilemma.q': 'Chi di voi due finisce sempre il cioccolato?',
    'intro.dilemma.step1': 'Una domanda su voi due, per tutti.',
    'intro.dilemma.step2': '3, 2, 1… ognuno indica se stesso o il partner, nello stesso momento.',
    'intro.dilemma.step3': 'Una coppia alla volta. Stessa persona indicata = 1 punto.',
    'intro.dilemma.step4': 'Prossima domanda! Vince il duo più in sintonia 👑',
    'intro.dilemma.title': 'Come si gioca a Flash?',
    'intro.flash.alt': 'Animazione: due coppie si dividono, una persona per lato. Sul lato A, Scarlett e poi Hazel leggono la domanda sul telefono e rispondono in segreto. Il telefono passa al lato B: Dave indovina la risposta di Scarlett, esatto, più 2. Pip indovina quella di Hazel, quasi, più 1.',
    'intro.flash.answer1': 'Mandorle',
    'intro.flash.answer2': 'Cioccolato fondente',
    'intro.flash.guess1': '«Mandorle!»',
    'intro.flash.guess2': '«Cioccolato?»',
    'intro.flash.q1': 'Il tuo snack preferito?',
    'intro.flash.q2': 'Mare o montagna?',
    'intro.flash.step1': 'Ogni coppia si divide: uno per lato.',
    'intro.flash.step2': 'Lato A: ognuno legge la domanda e risponde in segreto, a turno.',
    'intro.flash.step3': "Il telefono passa dall'altro lato.",
    'intro.flash.step4': 'Lato B: ognuno indovina la risposta del partner. Tutti giudicano!',
    'intro.flash.step5': 'Round 2: ci si scambia i ruoli. Vince il duo più in sintonia 👑',
    'intro.flash.title': 'Come si gioca a Dilemma?',
    'intro.question': 'Domanda {n}',
    'intro.step.next': 'Passo successivo',
    'intro.step.prev': 'Passo precedente',
    'intro.ultime.alt': 'Immagine: il programma del Definitivo. Round 1 e 2 in Dilemma, round 3 in Flash, poi una finale a raffica giudicata dagli altri.',
    'intro.ultime.final': 'Finale',
    'intro.ultime.r1': 'Uno risponde, il partner indovina',
    'intro.ultime.r2': 'Ci si scambia i ruoli',
    'intro.ultime.r3': '3, 2, 1… si indica',
    'intro.ultime.r4': 'Gli altri giudicano 💖 o 💀',
    'intro.ultime.rapid': 'A raffica',
    'intro.ultime.round': 'Round {n}',
    'intro.ultime.step1': 'Un mix di Dilemma e Flash.',
    'intro.ultime.step2': 'Tre round, poi una finale a raffica 👑',
    'intro.ultime.title': 'Come si gioca a Definitivo?',
    'intro.vote.close': 'Quasi +1',
    'intro.vote.exact': 'Esatto +2',
    'intro.vote.miss': 'Mancato 0',
  },
};

const introEntries = (code: (typeof codes)[number]) => Object.entries(dicts[code]).filter(([key]) => key.startsWith('intro.'));

/** Whole word, any letter (accents included) counts as part of a word. */
const word = (w: string) => new RegExp(`(?<![\\p{L}])${w}(?![\\p{L}])`, 'iu');

const FORBIDDEN: Record<string, string[]> = {
  gender: ['garçons', 'filles', 'boys', 'girls', 'chicos', 'chicas', 'ragazzi', 'ragazze'],
  half: ['moitié', 'half', 'mitad', 'metà'],
  versus: ['contre', 'against', 'versus', 'contra', 'contro'],
  otherGames: ['undercover', 'monopoly', 'taboo', 'tabou', 'pictionary', 'scrabble', 'cluedo', 'cranium', 'trivial pursuit', "time's up", 'cards against humanity'],
};

describe('intro strings: the 37 keys', () => {
  it.each(codes)('%s: exact text', (code) => {
    for (const key of NEW_KEYS) expect(dicts[code][key], `${code} ${key}`).toBe(EXPECTED[code][key]);
  });

  it('the same 37 keys exist in all four dictionaries, and no other intro.* key', () => {
    for (const code of codes) {
      const present = NEW_KEYS.filter((key) => key in dicts[code]);
      expect(present, code).toEqual([...NEW_KEYS]);
      expect(introEntries(code).map(([key]) => key).sort(), code).toEqual([...NEW_KEYS].sort());
    }
  });

  it.each(codes)('%s: intro.question and intro.ultime.round have exactly one {n}, and no other intro.* string has a placeholder', (code) => {
    expect(dicts[code]['intro.question']!.match(/\{n\}/g)).toHaveLength(1);
    expect(dicts[code]['intro.ultime.round']!.match(/\{n\}/g)).toHaveLength(1);
    for (const [key, value] of introEntries(code)) {
      const slots = value.match(/\{[^}]*\}/g) ?? [];
      expect(slots, `${code} ${key}`).toEqual(key === 'intro.question' || key === 'intro.ultime.round' ? ['{n}'] : []);
    }
  });
});

describe('intro strings: wording rules (whole words, every intro.* string)', () => {
  it('the matcher is whole-word and accent-aware', () => {
    expect(word('contre').test('Un jeu contre le temps')).toBe(true);
    expect(word('contro').test('il contrario')).toBe(false);
    expect(word('metà').test('la metà')).toBe(true);
    expect(word('uno').test('Qualcuno')).toBe(false);
    expect(word('moitié').test('La moitié.')).toBe(true);
    expect(word('half').test('Chalfont')).toBe(false);
  });

  for (const [rule, list] of Object.entries(FORBIDDEN)) {
    it.each(codes)(`${rule}: no forbidden word in %s`, (code) => {
      const hits: string[] = [];
      for (const [key, value] of introEntries(code)) {
        for (const w of list) if (word(w).test(value)) hits.push(`${key}: ${w}`);
      }
      expect(hits).toEqual([]);
    });
  }
});

describe('intro strings: hygiene (every intro.* string)', () => {
  /** A character class from code point ranges: the source holds no control or invisible character itself. */
  const charClass = (ranges: [number, number][]) => new RegExp('[' + ranges.map(([from, to]) => String.fromCodePoint(from) + '-' + String.fromCodePoint(to)).join('') + ']', 'u');
  const CONTROL = charClass([[0x0000, 0x001f], [0x007f, 0x009f]]);
  const INVISIBLE = charClass([[0x200b, 0x200f], [0x202a, 0x202e], [0x2060, 0x2069], [0xfeff, 0xfeff], [0x00ad, 0x00ad]]);

  it.each(codes)('%s: no URL, no "@", no control / zero-width / bidi character, no stray spaces', (code) => {
    for (const [key, value] of introEntries(code)) {
      expect(value, `${code} ${key}`).not.toMatch(/http/i);
      expect(value, `${code} ${key}`).not.toContain('@');
      expect(value, `${code} ${key}`).not.toMatch(CONTROL);
      expect(value, `${code} ${key}`).not.toMatch(INVISIBLE);
      expect(value, `${code} ${key}`).toBe(value.trim());
      expect(value, `${code} ${key}`).not.toMatch(/ {2}/);
    }
  });

  it('fr: plain spaces before "?", "!" and ":" (no no-break space)', () => {
    for (const [key, value] of introEntries('fr')) {
      expect(value, key).not.toMatch(new RegExp('[' + [0x00a0, 0x202f, 0x2009].map((code) => String.fromCodePoint(code)).join('') + ']', 'u'));
    }
  });
});
