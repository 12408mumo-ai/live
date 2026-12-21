import { describe, expect, it } from 'vitest';
import {
  decodeProposalPayload,
  encodeProposalPayload,
  proposalLinkPath,
  proposalLongLinkPath,
} from './linkPayload';
import { generatePoem } from './poem';
import { DEFAULT_THEME, normalizeTheme } from './theme';
import { fetchPublicProposal } from './proposalService';
import type { PublicProposal } from './types';

const AMARA: PublicProposal = {
  recipient_name: 'Amara',
  custom_message: 'For the one whose smile makes ordinary days feel golden — “truly”.',
  personalized_poem: generatePoem('Amara', 4),
  unique_slug: 'amara-x7k2p9q4',
};

describe('link payload (self-contained golden links)', () => {
  it('round-trips a proposal through encode → decode, unicode intact', () => {
    const encoded = encodeProposalPayload(AMARA);
    expect(encoded).toMatch(/^[A-Za-z0-9_-]+$/); // base64url, URL-safe
    expect(decodeProposalPayload(`#d=${encoded}`)).toEqual({
      ...AMARA,
      theme: DEFAULT_THEME,
      occasion: 'romantic-girlfriend',
      occasionDetails: {},
      content: {},
      animation: 'petals',
    });
  });

  it('rejects tampered, truncated or empty payloads', () => {
    expect(decodeProposalPayload('#d=not-valid!!!')).toBeNull();
    expect(decodeProposalPayload('#d=')).toBeNull();
    expect(decodeProposalPayload('')).toBeNull();
    const encoded = encodeProposalPayload(AMARA);
    expect(decodeProposalPayload(`#d=${encoded.slice(0, 20)}`)).toBeNull();
  });

  it('generated links are simple — no payload in the URL', () => {
    expect(proposalLinkPath(AMARA)).toBe('/proposal/amara-x7k2p9q4');
    expect(proposalLinkPath(AMARA, true)).toBe('/proposal/amara-x7k2p9q4?preview=1');
    expect(proposalLinkPath(AMARA, true)).not.toContain('#d=');
  });

  it('long any-phone links still carry (and decode) the payload', () => {
    const path = proposalLongLinkPath(AMARA, true);
    expect(path.startsWith('/proposal/amara-x7k2p9q4?preview=1#d=')).toBe(true);
    const fragment = path.slice(path.indexOf('#'));
    expect(decodeProposalPayload(fragment)?.recipient_name).toBe('Amara');
  });

  it('recipient page resolves a payload link with empty web storage', async () => {
    // No local proposals in this (fresh) storage — the link itself is enough,
    // which is what makes it open correctly on her phone.
    const decoded = decodeProposalPayload(`#d=${encodeProposalPayload(AMARA)}`);
    const resolved = await fetchPublicProposal('amara-x7k2p9q4', decoded);
    expect(resolved?.occasion).toBe('romantic-girlfriend');
    expect(resolved?.theme).toEqual(DEFAULT_THEME);
  });

  it('ignores a payload whose slug does not match the URL slug', async () => {
    const decoded = decodeProposalPayload(`#d=${encodeProposalPayload(AMARA)}`);
    const resolved = await fetchPublicProposal('someone-else-a1b2c3', decoded);
    expect(resolved).toBeNull();
  });
});

describe('theme in payload', () => {
  it('preserves a preset theme through the link', () => {
    const themed: PublicProposal = { ...AMARA, theme: normalizeTheme('blush-pink') };
    const decoded = decodeProposalPayload(`#d=${encodeProposalPayload(themed)}`);
    expect(decoded?.theme?.id).toBe('blush-pink');
    expect(decoded?.theme?.accent).toBe('#f2a7bb');
    expect(decoded?.theme?.flower).toBe('#f48fb1');
  });

  it('preserves custom colors through the link', () => {
    const custom = normalizeTheme({
      id: 'custom', background: '#0d1b2a', accent: '#e0aaff', accentSecondary: '#f3d5ff',
      text: '#ffffff', buttonBg: '#7b2cbf', buttonText: '#ffffff',
      butterfly: '#c77dff', flower: '#ffafcc', particle: '#bdb2ff',
    });
    const decoded = decodeProposalPayload(`#d=${encodeProposalPayload({ ...AMARA, theme: custom })}`);
    expect(decoded?.theme?.id).toBe('custom');
    expect(decoded?.theme?.background).toBe('#0d1b2a');
    expect(decoded?.theme?.buttonBg).toBe('#7b2cbf');
    expect(decoded?.theme?.particle).toBe('#bdb2ff');
  });

  it('older links without theme info decode to Black & Gold', () => {
    // AMARA carries no theme, so its encoded form is exactly a legacy link.
    const decoded = decodeProposalPayload(`#d=${encodeProposalPayload(AMARA)}`);
    expect(decoded?.theme).toEqual(DEFAULT_THEME);
  });
});

describe('occasion in payload', () => {
  it('preserves occasion, details, content and animation', () => {
    const themed: PublicProposal = {
      ...AMARA,
      occasion: 'birthday-wishes',
      occasionDetails: { date: 'March 21' },
      content: { closingTitle: 'Happy Birthday, Vivian!', introMessage: 'A surprise awaits.' },
      animation: 'balloons',
    };
    const decoded = decodeProposalPayload(`#d=${encodeProposalPayload(themed)}`);
    expect(decoded?.occasion).toBe('birthday-wishes');
    expect(decoded?.occasionDetails).toEqual({ date: 'March 21' });
    expect(decoded?.content?.closingTitle).toBe('Happy Birthday, Vivian!');
    expect(decoded?.animation).toBe('balloons');
  });

  it('legacy payloads without occasion resolve to the romantic proposal', () => {
    const decoded = decodeProposalPayload(`#d=${encodeProposalPayload(AMARA)}`);
    expect(decoded?.occasion).toBe('romantic-girlfriend');
    expect(decoded?.animation).toBe('petals');
  });
});
