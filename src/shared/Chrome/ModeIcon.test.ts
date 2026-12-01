import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { modeIconSmall } from './ModeIcon';

/**
 * The pictures follow the names players read. The file `mode-flash-*` is drawn for the game with the id `flash` (answer in secret): a question-mark bubble;
 * `mode-dilemma-*` for the id `dilemma` (3, 2, 1, point): a lightning bolt. The iPhone app holds the same four files, pinned by the same digests.
 */
const ART = path.join(__dirname, '../../assets/art');
const DIGESTS: Record<string, string> = {
  'mode-flash-128.webp': '372a42a7e03495a8bf95d7d84d4eef703d1cb0a00b3fb4ee6008f9f95702c92f',
  'mode-flash-256.webp': '3929d8aca0d1f3214ed6015857c900a3c09c77c441b1c7f1370ba953fd690f6c',
  'mode-dilemma-128.webp': 'db03c92e0a3cdd9fa09c516578d418a2095357212f168a52d6e4c8ca874d4c9f',
  'mode-dilemma-256.webp': 'bab7b882bc85595c04d283aa7bd303a399f40995766f11fa1b445289a4d90f4c',
};
const sha256 = (file: string) => createHash('sha256').update(readFileSync(path.join(ART, file))).digest('hex');

describe('ModeIcon: the picture files', () => {
  it.each(Object.entries(DIGESTS))('%s has the pinned content', (file, digest) => {
    expect(sha256(file)).toBe(digest);
  });

  it('serves a different picture for each mode', () => {
    const urls = [modeIconSmall('flash'), modeIconSmall('dilemma'), modeIconSmall('ultime')];
    expect(urls.every((url) => url !== '')).toBe(true);
    expect(new Set(urls).size).toBe(3);
  });
});
