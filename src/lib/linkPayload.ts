import type { PublicProposal } from './types';
import { proposalPath } from './poem';

/**
 * Self-contained proposal links — made for web-storage-only hosting.
 *
 * There is no server database, so the letter itself travels inside the link:
 * the proposal (name, poem, personal line, slug) is encoded as base64url in
 * the URL fragment (`#d=…`). Fragments are never sent to a web server, and
 * the link opens correctly on any phone or browser — she needs no account
 * and nothing is stored anywhere except her own browser.
 *
 * Encoding is UTF-8 safe (names/poems with accents, quotes and em dashes
 * round-trip cleanly). Decoding is defensive: any tampering or truncation
 * simply yields `null` and the page falls back to local web storage.
 */

const HASH_PREFIX = 'd=';

interface PayloadBody {
  n: string; // recipient name
  m: string | null; // custom message
  p: string; // poem
  s: string; // slug
}

function encodeBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function decodeBase64Url(value: string): string {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (ch) => ch.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

/** Encode just the public fields of a proposal for embedding in its link. */
export function encodeProposalPayload(proposal: PublicProposal): string {
  const body: PayloadBody = {
    n: proposal.recipient_name,
    m: proposal.custom_message ?? null,
    p: proposal.personalized_poem,
    s: proposal.unique_slug,
  };
  return encodeBase64Url(JSON.stringify(body));
}

/** Decode a `#d=…` fragment (or a raw payload). Returns null when invalid. */
export function decodeProposalPayload(value: string): PublicProposal | null {
  try {
    const raw = value.startsWith('#') ? value.slice(1) : value;
    const payload = raw.startsWith(HASH_PREFIX) ? raw.slice(HASH_PREFIX.length) : raw;
    if (!payload) return null;
    const parsed = JSON.parse(decodeBase64Url(payload)) as Partial<PayloadBody>;
    if (
      typeof parsed.n !== 'string' || !parsed.n.trim() ||
      typeof parsed.p !== 'string' || !parsed.p.trim() ||
      typeof parsed.s !== 'string' || !parsed.s.trim()
    ) {
      return null;
    }
    return {
      recipient_name: parsed.n,
      custom_message: typeof parsed.m === 'string' ? parsed.m : null,
      personalized_poem: parsed.p,
      unique_slug: parsed.s,
    };
  } catch {
    return null;
  }
}

/** Read the payload from the current page URL, if one is present. */
export function readPayloadFromLocation(): PublicProposal | null {
  if (typeof window === 'undefined') return null;
  return decodeProposalPayload(window.location.hash);
}

/** Full shareable URL: origin + path + `#d=…` payload. */
export function proposalUrl(proposal: PublicProposal): string {
  return `${window.location.origin}${proposalPath(proposal.unique_slug)}#${HASH_PREFIX}${encodeProposalPayload(proposal)}`;
}

/** In-app path (with payload) for preview links opened in a new tab. */
export function proposalLinkPath(proposal: PublicProposal, preview = false): string {
  const query = preview ? '?preview=1' : '';
  return `${proposalPath(proposal.unique_slug)}${query}#${HASH_PREFIX}${encodeProposalPayload(proposal)}`;
}
