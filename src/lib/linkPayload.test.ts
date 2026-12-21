import { describe, expect, it } from 'vitest';
import {
  decodeProposalPayload,
  encodeProposalPayload,
  proposalLinkPath,
} from './linkPayload';
import { generatePoem } from './poem';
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
    expect(decodeProposalPayload(`#d=${encoded}`)).toEqual(AMARA);
  });

  it('rejects tampered, truncated or empty payloads', () => {
    expect(decodeProposalPayload('#d=not-valid!!!')).toBeNull();
    expect(decodeProposalPayload('#d=')).toBeNull();
    expect(decodeProposalPayload('')).toBeNull();
    const encoded = encodeProposalPayload(AMARA);
    expect(decodeProposalPayload(`#d=${encoded.slice(0, 20)}`)).toBeNull();
  });

  it('builds preview paths carrying the payload in the fragment', () => {
    const path = proposalLinkPath(AMARA, true);
    expect(path.startsWith('/proposal/amara-x7k2p9q4?preview=1#d=')).toBe(true);
  });

  it('recipient page resolves a payload link with empty web storage', async () => {
    // No local proposals in this (fresh) storage — the link itself is enough,
    // which is what makes it open correctly on her phone.
    const decoded = decodeProposalPayload(`#d=${encodeProposalPayload(AMARA)}`);
    const resolved = await fetchPublicProposal('amara-x7k2p9q4', decoded);
    expect(resolved).toEqual(AMARA);
  });

  it('ignores a payload whose slug does not match the URL slug', async () => {
    const decoded = decodeProposalPayload(`#d=${encodeProposalPayload(AMARA)}`);
    const resolved = await fetchPublicProposal('someone-else-a1b2c3', decoded);
    expect(resolved).toBeNull();
  });
});
