import type { CSSProperties } from 'react';

/**
 * Proposal themes.
 *
 * A ThemeConfig is stored with every proposal (and inside its self-contained
 * link payload), so the recipient experience is re-skinned per proposal —
 * on any device — without a server. Applying a theme is done by setting
 * CSS custom properties (RGB triplets) on the proposal page; the Tailwind
 * palette (gold / ivory / ink / coal / muted) is wired to those variables,
 * so existing scenes re-theme automatically.
 */

export type ThemeId =
  | 'black-gold'
  | 'blush-pink'
  | 'purple-fantasy'
  | 'red-romance'
  | 'pearl-white'
  | 'emerald-green'
  | 'custom';

export interface ThemeConfig {
  id: ThemeId;
  /** Page background. */
  background: string;
  /** Secondary background (cards / letter). */
  surface: string;
  /** Primary accent (gold in the default theme). */
  accent: string;
  /** Secondary accent (light gold in the default theme). */
  accentSecondary: string;
  /** Deep accent (gradient stops, butterfly outlines). */
  accentDeep: string;
  /** Palest accent tint. */
  accentPale: string;
  /** Main text color. */
  text: string;
  muted: string;
  buttonBg: string;
  buttonText: string;
  butterfly: string;
  flower: string;
  particle: string;
}

const HEX_RE = /^#[0-9a-f]{6}$/i;

export function isHexColor(value: unknown): value is string {
  return typeof value === 'string' && HEX_RE.test(value.trim());
}

export function hexToRgbTriplet(hex: string): string {
  const clean = isHexColor(hex) ? hex : '#000000';
  const r = parseInt(clean.slice(1, 3), 16);
  const g = parseInt(clean.slice(3, 5), 16);
  const b = parseInt(clean.slice(5, 7), 16);
  return `${r} ${g} ${b}`;
}

/** Mix two hex colors; amount 0 → a, 1 → b. */
export function mixHex(a: string, b: string, amount: number): string {
  const parse = (hex: string) =>
    isHexColor(hex)
      ? [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)]
      : [0, 0, 0];
  const [r1, g1, b1] = parse(a);
  const [r2, g2, b2] = parse(b);
  const mix = (x: number, y: number) => Math.round(x + (y - x) * amount);
  const toHex = (v: number) => Math.min(255, Math.max(0, v)).toString(16).padStart(2, '0');
  return `#${toHex(mix(r1, r2))}${toHex(mix(g1, g2))}${toHex(mix(b1, b2))}`;
}

function relativeLuminance(hex: string): number {
  const channel = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  if (!isHexColor(hex)) return 0;
  const r = channel(parseInt(hex.slice(1, 3), 16));
  const g = channel(parseInt(hex.slice(3, 5), 16));
  const b = channel(parseInt(hex.slice(5, 7), 16));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Derive a matching surface color when the background is customized. */
export function deriveSurface(background: string): string {
  const target = relativeLuminance(background) > 0.35 ? '#000000' : '#ffffff';
  return mixHex(background, target, 0.055);
}

/** Derive muted text from the main text + background pairing. */
export function deriveMuted(text: string, background: string): string {
  return mixHex(text, background, 0.38);
}

/* ------------------------------------------------------------------ presets */

export const PRESETS: Record<Exclude<ThemeId, 'custom'>, ThemeConfig> = {
  'black-gold': {
    id: 'black-gold',
    background: '#080808',
    surface: '#121212',
    accent: '#d4af37',
    accentSecondary: '#f5de9a',
    accentDeep: '#9a7b24',
    accentPale: '#fbf3d5',
    text: '#f5f0e6',
    muted: '#b8b0a0',
    buttonBg: '#d4af37',
    buttonText: '#080808',
    butterfly: '#d4af37',
    flower: '#d4af37',
    particle: '#f5de9a',
  },
  'blush-pink': {
    id: 'blush-pink',
    background: '#220e18',
    surface: '#331722',
    accent: '#f2a7bb',
    accentSecondary: '#ffd3e0',
    accentDeep: '#d96c8c',
    accentPale: '#ffe9f0',
    text: '#fff3f6',
    muted: '#e4b7c6',
    buttonBg: '#f08cae',
    buttonText: '#2a0e18',
    butterfly: '#f7a8c4',
    flower: '#f48fb1',
    particle: '#ffc9da',
  },
  'purple-fantasy': {
    id: 'purple-fantasy',
    background: '#140b26',
    surface: '#1e1238',
    accent: '#a78bfa',
    accentSecondary: '#ddd6fe',
    accentDeep: '#6d28d9',
    accentPale: '#ede9fe',
    text: '#f5f0ff',
    muted: '#b9a8e8',
    buttonBg: '#8b5cf6',
    buttonText: '#ffffff',
    butterfly: '#a78bfa',
    flower: '#c4b5fd',
    particle: '#ddd6fe',
  },
  'red-romance': {
    id: 'red-romance',
    background: '#160608',
    surface: '#240b0e',
    accent: '#e11d48',
    accentSecondary: '#fda4af',
    accentDeep: '#881337',
    accentPale: '#ffe4e6',
    text: '#fff1f2',
    muted: '#e0adb3',
    buttonBg: '#e11d48',
    buttonText: '#ffffff',
    butterfly: '#f43f5e',
    flower: '#e11d48',
    particle: '#fda4af',
  },
  'pearl-white': {
    id: 'pearl-white',
    background: '#fbf8f2',
    surface: '#ffffff',
    accent: '#9aa5b1',
    accentSecondary: '#d8dee6',
    accentDeep: '#6e7a89',
    accentPale: '#eef1f5',
    text: '#2b2b28',
    muted: '#716c5e',
    buttonBg: '#39424e',
    buttonText: '#fbf8f2',
    butterfly: '#a9b4c4',
    flower: '#c9b458',
    particle: '#b8c0cc',
  },
  'emerald-green': {
    id: 'emerald-green',
    background: '#061812',
    surface: '#0b241b',
    accent: '#34d399',
    accentSecondary: '#f5de9a',
    accentDeep: '#047857',
    accentPale: '#d1fae5',
    text: '#ecfdf5',
    muted: '#9dbfa9',
    buttonBg: '#d4af37',
    buttonText: '#080808',
    butterfly: '#34d399',
    flower: '#d4af37',
    particle: '#f5de9a',
  },
};

export interface PresetInfo {
  id: Exclude<ThemeId, 'custom'>;
  label: string;
  tagline: string;
}

export const PRESET_LIST: PresetInfo[] = [
  { id: 'black-gold', label: 'Black & Gold', tagline: 'Luxurious gold on deep black' },
  { id: 'blush-pink', label: 'Blush Pink', tagline: 'Soft rose, tender and sweet' },
  { id: 'purple-fantasy', label: 'Purple Fantasy', tagline: 'Lavender magic and glowing stars' },
  { id: 'red-romance', label: 'Red Romance', tagline: 'Deep red roses on black' },
  { id: 'pearl-white', label: 'Pearl White', tagline: 'Ivory, pearl and silver' },
  { id: 'emerald-green', label: 'Emerald Green', tagline: 'Emerald leaves with gold' },
];

export const DEFAULT_THEME: ThemeConfig = PRESETS['black-gold'];

export function cloneTheme(theme: ThemeConfig): ThemeConfig {
  return { ...theme };
}

const COLOR_FIELDS: (Exclude<keyof ThemeConfig, 'id'>)[] = [
  'background',
  'surface',
  'accent',
  'accentSecondary',
  'accentDeep',
  'accentPale',
  'text',
  'muted',
  'buttonBg',
  'buttonText',
  'butterfly',
  'flower',
  'particle',
];

/**
 * Validate/normalize any (possibly partial or legacy) theme value.
 * Older links without theme info — and any tampered fields — fall back
 * per-field to Black & Gold, so the experience always renders correctly.
 */
export function normalizeTheme(raw: unknown): ThemeConfig {
  if (typeof raw === 'string' && raw in PRESETS) {
    return cloneTheme(PRESETS[raw as Exclude<ThemeId, 'custom'>]);
  }
  if (!raw || typeof raw !== 'object') return cloneTheme(DEFAULT_THEME);

  const input = raw as Partial<Record<keyof ThemeConfig, unknown>>;
  const hasColorFields = COLOR_FIELDS.some((field) => isHexColor(input[field]));
  const requestedId =
    typeof input.id === 'string' ? input.id : hasColorFields ? 'custom' : 'black-gold';
  const base =
    requestedId in PRESETS
      ? PRESETS[requestedId as Exclude<ThemeId, 'custom'>]
      : DEFAULT_THEME;

  const result = cloneTheme(base);
  result.id = (requestedId === 'custom' || requestedId in PRESETS ? requestedId : 'custom') as ThemeId;
  for (const field of COLOR_FIELDS) {
    const value = input[field];
    if (isHexColor(value)) result[field] = value.toLowerCase();
    else result[field] = result[field].toLowerCase();
  }
  return result;
}

/** CSS custom properties (RGB triplets) that re-skin a subtree to this theme. */
export function themeCssVars(theme: ThemeConfig): CSSProperties {
  const vars: Record<string, string> = {
    '--color-bg': hexToRgbTriplet(theme.background),
    '--color-surface': hexToRgbTriplet(theme.surface),
    '--color-accent': hexToRgbTriplet(theme.accent),
    '--color-accent2': hexToRgbTriplet(theme.accentSecondary),
    '--color-accent-deep': hexToRgbTriplet(theme.accentDeep),
    '--color-accent-pale': hexToRgbTriplet(theme.accentPale),
    '--color-text': hexToRgbTriplet(theme.text),
    '--color-muted': hexToRgbTriplet(theme.muted),
    '--color-btn-bg': hexToRgbTriplet(theme.buttonBg),
    '--color-btn-text': hexToRgbTriplet(theme.buttonText),
  };
  return vars as CSSProperties;
}
