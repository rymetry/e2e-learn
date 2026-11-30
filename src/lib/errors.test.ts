import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  ERROR_ENTRIES,
  type ErrorCategory,
  type ErrorEntry,
  filterErrorEntries,
} from './errors';

const CHAPTERS_DIR = new URL('../content/chapters/', import.meta.url);

// 公式のエラーコード一覧。上流 docs/reference/errors.mdx の表から作り、リリース追従で更新する。
const OFFICIAL_CODES: readonly string[] = JSON.parse(
  readFileSync(
    new URL('../../tracking/error-codes.json', import.meta.url),
    'utf8',
  ),
).codes;

function frontmatterValue(source: string, key: string): string {
  const match = source.match(new RegExp(`^${key}: "(.*)"$`, 'm'));
  if (!match) throw new Error(`frontmatter has no ${key}`);
  return match[1];
}

// 逆引きページの「関連章」の表記。章の frontmatter から組み立てる。
function chapterLabel(source: string): string {
  const part = frontmatterValue(source, 'part');
  const number = frontmatterValue(source, 'chapterNumber');
  const title = frontmatterValue(source, 'title');
  if (part === 'appendix') return `付録 ${number} ${title}`;
  if (part === 'setup') return title;
  return `第 ${number} 章 ${title}`;
}

const CHAPTERS = readdirSync(CHAPTERS_DIR)
  .filter((file) => file.endsWith('.mdx'))
  .map((file) => {
    const source = readFileSync(new URL(file, CHAPTERS_DIR), 'utf8');
    return {
      slug: file.replace(/\.mdx$/, ''),
      label: chapterLabel(source),
      source,
    };
  });

describe('ERROR_ENTRIES', () => {
  const codes = ERROR_ENTRIES.map((entry) => entry.code);

  it('contains unique error codes covering all categories', () => {
    expect(new Set(codes).size).toBe(codes.length);

    const categories = new Set(ERROR_ENTRIES.map((entry) => entry.category));
    expect(categories).toEqual(
      new Set<ErrorCategory>([
        'setup',
        'locator',
        'agent',
        'runtime',
        'config',
      ]),
    );
  });

  it('uses only codes from the official error reference', () => {
    expect(OFFICIAL_CODES.length).toBeGreaterThan(0);
    expect(codes.filter((code) => !OFFICIAL_CODES.includes(code))).toEqual([]);
  });

  it('lists every official error code the chapters mention', () => {
    const mentioned = new Set(
      CHAPTERS.flatMap(({ source }) =>
        [...source.matchAll(/`([A-Z][A-Z0-9]*(?:_[A-Z0-9]+)+)`/g)].map(
          (match) => match[1],
        ),
      ).filter((token) => OFFICIAL_CODES.includes(token)),
    );
    expect(mentioned.size).toBeGreaterThan(0);
    expect([...mentioned].filter((code) => !codes.includes(code))).toEqual([]);
  });

  it("links each entry to an existing chapter under that chapter's label", () => {
    expect(CHAPTERS.length).toBeGreaterThan(0);

    for (const entry of ERROR_ENTRIES) {
      const chapter = CHAPTERS.find((item) => item.slug === entry.chapterSlug);
      expect(chapter, entry.code).toBeDefined();
      expect(entry.chapterLabel, entry.code).toBe(chapter?.label);
    }
  });

  it('has non-empty fields without em-dashes or spaced en-dashes', () => {
    expect(ERROR_ENTRIES.length).toBeGreaterThan(0);

    for (const entry of ERROR_ENTRIES) {
      for (const value of [
        entry.code,
        entry.symptom,
        entry.cause,
        entry.fix,
        entry.chapterSlug,
        entry.chapterLabel,
      ]) {
        expect(value.trim().length).toBeGreaterThan(0);
        expect(value).not.toContain('\u2014');
        expect(value).not.toContain(' \u2013 ');
      }
    }
  });
});

describe('filterErrorEntries', () => {
  const sampleEntries: readonly ErrorEntry[] = [
    {
      code: 'ALPHA_CODE',
      category: 'setup',
      symptom: 'SymptomAlpha text',
      cause: 'CauseAlpha reason',
      fix: 'FixAlpha remedy',
      chapterSlug: '01-setup-and-first-run',
      chapterLabel: 'Ch 1',
    },
    {
      code: 'BETA_CODE',
      category: 'locator',
      symptom: 'SymptomBeta text',
      cause: 'CauseBeta reason',
      fix: 'FixBeta remedy',
      chapterSlug: '02-locators',
      chapterLabel: 'Ch 2',
    },
    {
      code: 'GAMMA_CODE',
      category: 'agent',
      symptom: 'SymptomGamma text',
      cause: 'CauseGamma reason',
      fix: 'FixGamma remedy',
      chapterSlug: '06-agent-steps',
      chapterLabel: 'Ch 6',
    },
  ];

  it('returns all entries when query is blank and category is all', () => {
    expect(filterErrorEntries(sampleEntries, '', 'all')).toEqual(sampleEntries);
    expect(filterErrorEntries(sampleEntries, '   ', 'all')).toEqual(
      sampleEntries,
    );
  });

  it('filters strictly by category when query is empty', () => {
    expect(filterErrorEntries(sampleEntries, '', 'locator')).toEqual([
      sampleEntries[1],
    ]);
  });

  it('matches case-insensitively and trims query across code, symptom, cause, and fix', () => {
    expect(filterErrorEntries(sampleEntries, '  alpha_code  ', 'all')).toEqual([
      sampleEntries[0],
    ]);
    expect(filterErrorEntries(sampleEntries, 'SYMPTOMBETA', 'all')).toEqual([
      sampleEntries[1],
    ]);
    expect(filterErrorEntries(sampleEntries, 'causegamma', 'all')).toEqual([
      sampleEntries[2],
    ]);
    expect(filterErrorEntries(sampleEntries, 'FIXBETA', 'all')).toEqual([
      sampleEntries[1],
    ]);
  });

  it('applies category and query together', () => {
    expect(filterErrorEntries(sampleEntries, 'alpha', 'setup')).toEqual([
      sampleEntries[0],
    ]);
    expect(filterErrorEntries(sampleEntries, 'alpha', 'locator')).toEqual([]);
    expect(filterErrorEntries(sampleEntries, 'nonexistent', 'all')).toEqual([]);
  });
});
