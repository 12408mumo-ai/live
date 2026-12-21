import { describe, expect, it } from 'vitest';
import {
  POEM_VARIANT_COUNT,
  generatePoem,
  generateSlug,
  proposalPath,
  slugifyName,
  tidyName,
} from './poem';

describe('tidyName', () => {
  it('trims, collapses whitespace and capitalizes', () => {
    expect(tidyName('  amara  njeri ')).toBe('Amara Njeri');
    expect(tidyName('AMARA')).toBe('Amara');
    expect(tidyName('zuri')).toBe('Zuri');
  });
});

describe('generatePoem', () => {
  it('weaves the name into every variant', () => {
    for (let variant = 0; variant < POEM_VARIANT_COUNT; variant++) {
      const poem = generatePoem('Amara', variant);
      expect(poem).toContain('Amara');
      expect(poem.split('\n').filter((l) => l.trim()).length).toBeGreaterThanOrEqual(8);
    }
  });

  it('produces distinct poems per variant (and cycles safely)', () => {
    const poems = Array.from({ length: POEM_VARIANT_COUNT }, (_, i) => generatePoem('Zuri', i));
    expect(new Set(poems).size).toBe(POEM_VARIANT_COUNT);
    expect(generatePoem('Zuri', POEM_VARIANT_COUNT)).toBe(poems[0]);
    expect(generatePoem('Zuri', -1)).toBe(poems[POEM_VARIANT_COUNT - 1]);
  });

  it('returns empty for a blank name', () => {
    expect(generatePoem('   ')).toBe('');
  });
});

describe('slugs', () => {
  it('slugifies names (including accents)', () => {
    expect(slugifyName('Amara Njeri')).toBe('amara-njeri');
    expect(slugifyName('José-María!')).toBe('jose-maria');
    expect(slugifyName('!!!')).toBe('my-love');
  });

  it('generates unique, well-formed slugs', () => {
    const taken = new Set<string>();
    const first = generateSlug('Amara', (s) => taken.has(s));
    taken.add(first);
    const second = generateSlug('Amara', (s) => taken.has(s));
    expect(first).toMatch(/^amara-[a-z0-9]{8}$/);
    expect(second).toMatch(/^amara-[a-z0-9]{8}$/);
    expect(second).not.toBe(first);
  });

  it('builds proposal paths', () => {
    expect(proposalPath('amara-x7k2p9q4')).toBe('/proposal/amara-x7k2p9q4');
  });
});
