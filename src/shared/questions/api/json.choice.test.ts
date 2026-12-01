import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { BANK_DIFFICULTIES, BANK_THEMES, isBankDifficulty, isBankTheme } from '@/test/bankLabels';
import { bankProblems } from '@/test/bankRules';
import type { TQuestion } from '../domain/types';
import { createQuestionsJsonApi } from './json';

/**
 * The question bank files `src/data/questions.{fr,en,es,it}.json`, checked on the REAL files. Twenty Love & Intimacy rows were
 * removed (17 classic rows and 3 choice rows), so the bank holds 1,175 rows: 1,118 classic rows, then 57 choice rows.
 *   - the classic rows are the old ones minus the removed ids, in the same order: their canonical content (keys sorted, rows in file
 *     order) has the sha-256 in `BASE`, so any edit, reorder or reformat of a classic row fails here;
 *   - the rows after them are exactly the 57 choice rows (`CHOICE_IDS`, in order), whose canonical content has the sha-256 in `CHOICE`;
 *   - none of the removed ids is in any language;
 *   - the loader serves them (schema), and the bank rules (`bankProblems`) report nothing.
 */

const LANGS = ['fr', 'en', 'es', 'it'] as const;
const CLASSIC_ROWS = 1118;
const CHOICE_ROWS = 57;
const TOTAL_ROWS = CLASSIC_ROWS + CHOICE_ROWS;

/** The Love & Intimacy rows that left the bank: 17 classic ids, then 3 choice ids. */
const REMOVED_IDS = [518, 519, 525, 528, 533, 539, 544, 545, 552, 553, 563, 570, 574, 581, 589, 600, 603, 1189, 1191, 1195];
/** The choice ids that stay: 1136 to 1195 without 1189, 1191 and 1195. */
const CHOICE_IDS = Array.from({ length: 60 }, (_, i) => 1136 + i).filter((id) => !REMOVED_IDS.includes(id));

/** sha-256 of the canonical JSON of the 1,118 classic rows (the old classic rows minus the removed ids). */
const BASE: Record<(typeof LANGS)[number], string> = {
  fr: '0513d1c9dc19dba34bd5d0b577d36dbf06cabb6fc513e296d4ade51bd43ed288',
  en: '367b0a79026b0a19fb7abbe397c87200d1c8f5c2c51d8a40f47efb736884e426',
  es: 'fac0af9665a7c1510c2d7655f8151aed64597fb715e42d3798be76f8e0909060',
  it: '0627f59c0369185a611f615a035e7c702dc4f6edc13e32a5d2a8e6fcef9ad2cb',
};
/** sha-256 of the canonical JSON of the 57 choice rows. */
const CHOICE: Record<(typeof LANGS)[number], string> = {
  fr: '751597c120cd01300417c5542a2cc7207ab2c1cd70d7d270557dffdb431a4d93',
  en: '097ebd2ad341596fdced112e968dfd3e097b192de2f72eee06bd3f63af5651c0',
  es: '1955daae6cc77dbb27b30d28e862359717cc8bd9a0a52286e03bce7c1702ce72',
  it: '720c3d804779c262e64282c3a68ae9739405c05cb2bde01b495ea013d23a983e',
};

/** sha-256 of the BYTES of each file: the web's files are byte-identical to the iPhone app's, `JSON.stringify(rows, null, 1)` with no
 *  trailing newline (the existing layout). */
const FILE: Record<(typeof LANGS)[number], string> = {
  fr: 'c9131f7a645ba2a2b6fe739cdd95c5744fd7e0f9a27b6f01104580da9796f6e3',
  en: 'dd4bab8ad89bb3ac9e9485cea588a688211a89cc9dd3c6099f8d558818e09984',
  es: 'c662a5ac36d20e60dfc5e13c2d471e04bcfc45cf765d582994fcf0767e307544',
  it: 'e5418d56ba79744964d890497b84b56f522e2cf37c31719afe6a40a33993160c',
};
/** `handoff/` holds the ORIGINAL 1,035-row FR and EN inputs (no ES) and is never edited (CLAUDE.md, BRIEF.md: `src/data` is the source of
 *  truth and has moved past it). These are the hashes they have today: the bank files must leave them alone. */
const HANDOFF: Record<'fr' | 'en', string> = {
  fr: '8b6c1ee4135157ab1cbf59ede606332b033e86f509b5da6ed626c614c9b96dc5',
  en: 'f00325196a02eb218d12e05cd226a5a59c2592515eedb4e6d2b6691f4aaa4279',
};
const sha256Bytes = (file: string) => createHash('sha256').update(readFileSync(file)).digest('hex');

const canonical = (value: unknown): string =>
  Array.isArray(value)
    ? `[${value.map(canonical).join(',')}]`
    : value !== null && typeof value === 'object'
      ? `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonical((value as Record<string, unknown>)[key])}`).join(',')}}`
      : JSON.stringify(value);
const sha256 = (value: unknown) => createHash('sha256').update(canonical(value)).digest('hex');

type TRawLabelRow = { id: number; type: string; theme: unknown; difficulty: unknown };
const rawRows = (lang: string): TRawLabelRow[] => JSON.parse(readFileSync(path.join(__dirname, '../../../data', `questions.${lang}.json`), 'utf8'));
const rawBanks = () => Object.fromEntries(LANGS.map((lang) => [lang, rawRows(lang)])) as unknown as Parameters<typeof bankProblems>[0];
const loaded = () => Object.fromEntries(LANGS.map((lang) => [lang, createQuestionsJsonApi().list({ lang })])) as Record<(typeof LANGS)[number], TQuestion[]>;

describe.each(LANGS)('the %s bank file', (lang) => {
  const rows = rawRows(lang);

  it('is byte-identical to the iPhone app\'s file', () => {
    expect(sha256Bytes(path.join(__dirname, '../../../data', `questions.${lang}.json`))).toBe(FILE[lang]);
  });

  it('holds 1,175 rows: 1,118 classic rows, then 57 choice rows', () => {
    expect(rows).toHaveLength(TOTAL_ROWS);
    expect(rows.slice(0, CLASSIC_ROWS).some((row) => row.type === 'choice')).toBe(false);
    expect(rows.slice(CLASSIC_ROWS).every((row) => row.type === 'choice')).toBe(true);
    expect(rows.filter((row) => row.type === 'choice')).toHaveLength(CHOICE_ROWS);
  });

  it('keeps the classic rows in content and order (they hash as pinned)', () => {
    expect(sha256(rows.slice(0, CLASSIC_ROWS))).toBe(BASE[lang]);
  });

  it('then holds exactly the 57 choice rows, in order, with the pinned content', () => {
    const added = rows.slice(CLASSIC_ROWS);
    expect(added.map((row) => row.id)).toEqual(CHOICE_IDS);
    expect(sha256(added)).toBe(CHOICE[lang]);
  });

  it('has none of the 20 removed ids', () => {
    const ids = new Set(rows.map((row) => row.id));
    expect(REMOVED_IDS.filter((id) => ids.has(id))).toEqual([]);
  });

  it('counts the types it should: open 643, who_of_two 266, this_or_that 115, yes_no 94, choice 57', () => {
    const count = (type: string) => rows.filter((row) => row.type === type).length;
    expect(['open', 'who_of_two', 'this_or_that', 'yes_no', 'choice'].map(count)).toEqual([643, 266, 115, 94, 57]);
  });
});

describe('the banks, served by the loader', () => {
  it('serve 57 choice questions in every language (the schema accepts every row)', () => {
    const banks = loaded();
    for (const lang of LANGS) {
      const choices = banks[lang].filter((q) => q.type === 'choice');
      expect({ lang, ids: choices.map((q) => q.id) }).toEqual({ lang, ids: CHOICE_IDS });
      expect(banks[lang]).toHaveLength(TOTAL_ROWS);
    }
  });

  it('pass the bank rules: same ids, order, theme, difficulty, type and option count as FR; known labels; limits 140 / 100; no {name} in a choice', () => {
    expect(bankProblems(rawBanks())).toEqual([]);
  });

  it('draw the choice pool from the real files: filtering by type gives the 57 in each language', () => {
    for (const lang of LANGS) expect(createQuestionsJsonApi().list({ lang, types: ['choice'] })).toHaveLength(CHOICE_ROWS);
  });
});

describe('the editorial labels on the raw rows', () => {
  const fr = rawRows('fr');

  it.each(['en', 'es', 'it'] as const)('%s has, per id, the theme and the difficulty of French', (lang) => {
    const labels = (rows: TRawLabelRow[]) => rows.map((row) => [row.id, row.theme, row.difficulty]);
    expect(labels(rawRows(lang))).toEqual(labels(fr));
  });

  it.each(LANGS)('%s: every theme is one of the 12 known ids and every difficulty one of easy / medium / hard', (lang) => {
    const rows = rawRows(lang);
    expect(rows.filter((row) => !isBankTheme(row.theme)).map((row) => row.id)).toEqual([]);
    expect(rows.filter((row) => !isBankDifficulty(row.difficulty)).map((row) => row.id)).toEqual([]);
    expect(BANK_THEMES).toHaveLength(12);
    expect([...BANK_DIFFICULTIES]).toEqual(['easy', 'medium', 'hard']);
  });
});

describe('handoff/ stays as delivered', () => {
  it.each(['fr', 'en'] as const)('handoff/data/questions.%s.json is untouched (no choice rows, no edit in place)', (lang) => {
    expect(sha256Bytes(path.join(process.cwd(), 'handoff/data', `questions.${lang}.json`))).toBe(HANDOFF[lang]);
  });
});
