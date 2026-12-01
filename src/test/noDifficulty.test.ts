import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * The difficulty step, its levels and the theme picker are gone. The question bank keeps `theme` and `difficulty` as editorial labels
 * (in `src/data` only); nothing else in `src` may name them: not the code, not the styles, not a comment.
 */

const SRC = path.join(__dirname, '..');
const TEXT = /\.(ts|tsx|css|js|jsx|html|md|svg)$/;
const TEST_FILE = /\.test\.(ts|tsx)$/;
const BANNED = [/difficulty/i, /THEME_IDS/, /loveIntimacy/];

/** Every text file under `src` that is not data, a test or a test helper. */
function sources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const rel = path.relative(SRC, full);
      return rel === 'data' || rel === 'test' ? [] : sources(full);
    }
    return TEXT.test(entry.name) && !TEST_FILE.test(entry.name) ? [full] : [];
  });
}

describe('no trace of the difficulty step outside the bank', () => {
  const files = sources(SRC);

  it('scans the app (a guard that scans nothing guards nothing)', () => {
    const rel = files.map((file) => path.relative(SRC, file));
    expect(files.length).toBeGreaterThan(100);
    expect(rel).toContain(path.join('views', 'Intro', 'index.tsx'));
    expect(rel).toContain(path.join('shared', 'questions', 'domain', 'services.ts'));
    expect(rel).toContain('routeTree.gen.ts');
    expect(rel.some((file) => file.startsWith('data'))).toBe(false);
  });

  it('no non-test file under src, outside src/data, mentions difficulty, GameDifficulty, THEME_IDS or loveIntimacy', () => {
    const hits = files.flatMap((file) => {
      const text = readFileSync(file, 'utf8');
      return BANNED.filter((re) => re.test(text)).map((re) => `${path.relative(SRC, file)}: ${re}`);
    });
    expect(hits).toEqual([]);
  });

  it('the Difficulty view and its route are gone', () => {
    const rel = files.map((file) => path.relative(SRC, file));
    expect(rel.filter((file) => /Difficulty|difficulty/.test(file))).toEqual([]);
    expect(() => readdirSync(path.join(SRC, 'views', 'Difficulty'))).toThrow();
  });
});
