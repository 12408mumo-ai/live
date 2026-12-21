import { describe, expect, it } from 'vitest';
import {
  DEFAULT_THEME,
  PRESET_LIST,
  PRESETS,
  cloneTheme,
  deriveSurface,
  hexToRgbTriplet,
  isHexColor,
  mixHex,
  normalizeTheme,
  themeCssVars,
} from './theme';

describe('preset themes', () => {
  it('provides all six presets with complete, valid colors', () => {
    expect(PRESET_LIST.map((p) => p.id)).toEqual([
      'black-gold',
      'blush-pink',
      'purple-fantasy',
      'red-romance',
      'pearl-white',
      'emerald-green',
    ]);
    for (const preset of PRESET_LIST) {
      const config = PRESETS[preset.id];
      expect(config.id).toBe(preset.id);
      for (const field of [
        'background', 'surface', 'accent', 'accentSecondary', 'accentDeep',
        'accentPale', 'text', 'muted', 'buttonBg', 'buttonText',
        'butterfly', 'flower', 'particle',
      ] as const) {
        expect(isHexColor(config[field]), `${preset.id}.${field}`).toBe(true);
      }
    }
  });

  it('default theme is Black & Gold', () => {
    expect(DEFAULT_THEME.id).toBe('black-gold');
    expect(DEFAULT_THEME.accent).toBe('#d4af37');
    expect(DEFAULT_THEME.background).toBe('#080808');
  });

  it('each preset re-skins butterflies, flowers and particles distinctly', () => {
    const butterflies = new Set(PRESET_LIST.map((p) => PRESETS[p.id].butterfly));
    const flowers = new Set(PRESET_LIST.map((p) => PRESETS[p.id].flower));
    expect(butterflies.size).toBeGreaterThanOrEqual(5);
    expect(flowers.size).toBeGreaterThanOrEqual(5);
    expect(PRESETS['blush-pink'].butterfly).toBe('#f7a8c4');
    expect(PRESETS['emerald-green'].flower).toBe('#d4af37');
    expect(PRESETS['pearl-white'].background).toBe('#fbf8f2');
  });
});

describe('normalizeTheme', () => {
  it('defaults missing/legacy values to Black & Gold', () => {
    expect(normalizeTheme(undefined)).toEqual(DEFAULT_THEME);
    expect(normalizeTheme(null)).toEqual(DEFAULT_THEME);
    expect(normalizeTheme({})).toEqual(DEFAULT_THEME);
    expect(normalizeTheme('nonsense')).toEqual(DEFAULT_THEME);
  });

  it('accepts a preset id string', () => {
    expect(normalizeTheme('red-romance').id).toBe('red-romance');
    expect(normalizeTheme('red-romance').accent).toBe('#e11d48');
  });

  it('keeps valid custom colors and falls back per-field on invalid ones', () => {
    const normalized = normalizeTheme({
      id: 'custom',
      accent: '#FF7A59',
      background: 'not-a-color',
      text: '#12345',
      buttonBg: '#102030',
    });
    expect(normalized.id).toBe('custom');
    expect(normalized.accent).toBe('#ff7a59');
    expect(normalized.buttonBg).toBe('#102030');
    expect(normalized.background).toBe(DEFAULT_THEME.background);
    expect(normalized.text).toBe(DEFAULT_THEME.text);
  });

  it('clones are independent (editing one proposal theme cannot leak)', () => {
    const a = cloneTheme(PRESETS['blush-pink']);
    const b = cloneTheme(PRESETS['blush-pink']);
    a.accent = '#000000';
    expect(b.accent).toBe('#f2a7bb');
    expect(PRESETS['blush-pink'].accent).toBe('#f2a7bb');
  });
});

describe('color helpers', () => {
  it('converts hex to RGB triplets', () => {
    expect(hexToRgbTriplet('#D4AF37')).toBe('212 175 55');
    expect(hexToRgbTriplet('#080808')).toBe('8 8 8');
    expect(hexToRgbTriplet('bogus')).toBe('0 0 0');
  });

  it('mixes and derives surfaces into valid hex colors', () => {
    expect(mixHex('#000000', '#ffffff', 0.5)).toBe('#808080');
    expect(isHexColor(deriveSurface('#080808'))).toBe(true);
    expect(isHexColor(deriveSurface('#FBF8F2'))).toBe(true);
  });

  it('themeCssVars exposes the full variable set', () => {
    const vars = themeCssVars(PRESETS['purple-fantasy']) as Record<string, string>;
    expect(vars['--color-accent']).toBe('167 139 250');
    expect(vars['--color-bg']).toBe('20 11 38');
    expect(vars['--color-btn-text']).toBe('255 255 255');
    expect(Object.keys(vars)).toHaveLength(10);
  });
});
