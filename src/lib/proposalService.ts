import { generateSlug, generatePoem, tidyName } from './poem';
import { normalizeTheme } from './theme';
import {
  getOccasionTemplate,
  normalizeOccasionId,
  type ExperienceContent,
  type OccasionDetails,
} from './occasions';
import type { Proposal, ProposalInput, ProposalResponse, PublicProposal } from './types';

/**
 * Web-storage-only data layer. There is no database and no server:
 *
 * • On the creator's device, proposals are kept in `localStorage` so the
 *   dashboard can list, edit, copy and delete them here.
 * • Each shareable link also carries its own letter payload in the URL
 *   fragment (see linkPayload.ts), so it opens correctly on the recipient's
 *   phone — where the opened/answered stamps are likewise kept in her
 *   local web storage. If she opens the link in this same browser, the
 *   dashboard reflects those stamps immediately.
 */

const LOCAL_KEY = 'golden-proposal:proposals:v1';
const RECIPIENT_PREFIX = 'golden-proposal:recipient:';

function uid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function nowIso(): string {
  return new Date().toISOString();
}

/* ---------------------------------------------------------- local storage */

function seedLocal(): Proposal[] {
  const twoDaysAgo = new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString();
  const yesterday = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
  const samples: Proposal[] = [
    {
      id: uid(),
      recipient_name: 'Amara',
      custom_message: 'For the one whose smile makes ordinary days feel golden.',
      personalized_poem: generatePoem('Amara', 0),
      theme: normalizeTheme(undefined),
      occasion: 'romantic-girlfriend',
      occasionDetails: {},
      content: {},
      animation: 'petals',
      unique_slug: 'amara-golden1',
      created_at: twoDaysAgo,
      updated_at: twoDaysAgo,
      opened_at: yesterday,
      response: 'yes',
      response_at: yesterday,
    },
    {
      id: uid(),
      recipient_name: 'Zuri',
      custom_message: null,
      personalized_poem: generatePoem('Zuri', 1),
      theme: normalizeTheme('blush-pink'),
      occasion: 'birthday-wishes',
      occasionDetails: {},
      content: {},
      animation: 'balloons',
      unique_slug: 'zuri-golden2',
      created_at: yesterday,
      updated_at: yesterday,
      opened_at: null,
      response: null,
      response_at: null,
    },
  ];
  writeLocal(samples);
  return samples;
}

function readLocal(): Proposal[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_KEY);
    if (!raw) return seedLocal();
    const parsed = JSON.parse(raw) as Proposal[];
    return Array.isArray(parsed) ? parsed : seedLocal();
  } catch {
    return [];
  }
}

function writeLocal(proposals: Proposal[]): void {
  try {
    window.localStorage.setItem(LOCAL_KEY, JSON.stringify(proposals));
  } catch {
    /* storage full/blocked — degrade gracefully */
  }
}

function localBySlug(slug: string): Proposal | undefined {
  return readLocal().find((p) => p.unique_slug === slug);
}

function toPublic(p: Proposal): PublicProposal {
  return {
    recipient_name: p.recipient_name,
    custom_message: p.custom_message,
    personalized_poem: p.personalized_poem,
    unique_slug: p.unique_slug,
    // Legacy stored proposals may lack a theme → Black & Gold.
    theme: normalizeTheme(p.theme),
    ...normalizeOccasionFields(p),
  };
}

/** Normalize themes on records read from storage (older saves have none). */
function withNormalizedTheme(p: Proposal): Proposal {
  return { ...p, theme: normalizeTheme(p.theme) };
}

/** Normalize occasion fields; legacy records (pre-occasions) become the classic proposal. */
function normalizeOccasionFields(input: {
  occasion?: string;
  occasionDetails?: OccasionDetails;
  content?: ExperienceContent;
  animation?: string;
}): { occasion: string; occasionDetails: OccasionDetails; content: ExperienceContent; animation: string } {
  const occasion = normalizeOccasionId(input.occasion);
  const template = getOccasionTemplate(occasion);
  return {
    occasion,
    occasionDetails: input.occasionDetails && typeof input.occasionDetails === 'object' ? input.occasionDetails : {},
    content: input.content && typeof input.content === 'object' ? input.content : {},
    animation:
      input.animation && input.animation.trim() ? input.animation : template.celebrationDecor,
  };
}

function withOccasion(p: Proposal): Proposal {
  return { ...p, ...normalizeOccasionFields(p) };
}

/* ------------------------------------------ recipient device bookkeeping */

interface RecipientRecord {
  opened_at: string | null;
  response: ProposalResponse | null;
  response_at: string | null;
}

function readRecipientRecord(slug: string): RecipientRecord {
  try {
    const raw = window.localStorage.getItem(RECIPIENT_PREFIX + slug);
    if (raw) return JSON.parse(raw) as RecipientRecord;
  } catch {
    /* ignore */
  }
  return { opened_at: null, response: null, response_at: null };
}

function writeRecipientRecord(slug: string, record: RecipientRecord): void {
  try {
    window.localStorage.setItem(RECIPIENT_PREFIX + slug, JSON.stringify(record));
  } catch {
    /* ignore */
  }
}

/** Apply an opened/answered stamp to every local copy that knows this slug. */
function stampLocalProposal(slug: string, patch: Partial<Proposal>): void {
  const all = readLocal();
  if (!all.some((p) => p.unique_slug === slug)) return;
  writeLocal(
    all.map((p) => (p.unique_slug === slug ? { ...p, ...patch, updated_at: nowIso() } : p)),
  );
}

/* ------------------------------------------------------------- public API */

/**
 * Resolve a proposal for the recipient page.
 * Prefers the self-contained payload carried in the link (works on any
 * device); falls back to this browser's web storage for plain slug links.
 */
export async function fetchPublicProposal(
  slug: string,
  payload?: PublicProposal | null,
): Promise<PublicProposal | null> {
  if (payload && payload.unique_slug === slug) {
    return { ...payload, theme: normalizeTheme(payload.theme), ...normalizeOccasionFields(payload) };
  }
  const found = localBySlug(slug);
  return found ? toPublic(found) : null;
}

export async function markProposalOpened(slug: string): Promise<void> {
  const record = readRecipientRecord(slug);
  if (!record.opened_at) {
    const stamp = nowIso();
    writeRecipientRecord(slug, { ...record, opened_at: stamp });
    stampLocalProposal(slug, { opened_at: stamp });
  }
}

export async function recordProposalResponse(slug: string, response: ProposalResponse): Promise<void> {
  const record = readRecipientRecord(slug);
  if (!record.response) {
    const stamp = nowIso();
    writeRecipientRecord(slug, { ...record, response, response_at: stamp });
    if (!record.opened_at) writeRecipientRecord(slug, { ...record, opened_at: stamp, response, response_at: stamp });
    stampLocalProposal(slug, { response, response_at: stamp, opened_at: record.opened_at ?? stamp });
  }
}

/* -------------------------------------------------------------- admin API */

/** Dashboard list from web storage, merged with this browser's recipient stamps. */
export async function listProposals(): Promise<Proposal[]> {
  return readLocal()
    .map((raw) => {
      const p = withOccasion(withNormalizedTheme(raw));
      const record = readRecipientRecord(p.unique_slug);
      return {
        ...p,
        opened_at: p.opened_at ?? record.opened_at,
        response: p.response ?? record.response,
        response_at: p.response_at ?? record.response_at,
      };
    })
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export async function getProposalById(id: string): Promise<Proposal | null> {
  const list = await listProposals();
  return list.find((p) => p.id === id) ?? null;
}

export async function createProposal(input: ProposalInput): Promise<Proposal> {
  const recipient_name = tidyName(input.recipient_name);
  const all = readLocal();
  const taken = new Set(all.map((p) => p.unique_slug));
  const stamp = nowIso();
  const proposal: Proposal = {
    id: uid(),
    recipient_name,
    custom_message: input.custom_message?.trim() ? input.custom_message.trim() : null,
    personalized_poem: input.personalized_poem.trim(),
    theme: normalizeTheme(input.theme),
    ...normalizeOccasionFields(input),
    unique_slug: generateSlug(recipient_name, (s) => taken.has(s)),
    created_at: stamp,
    updated_at: stamp,
    opened_at: null,
    response: null,
    response_at: null,
  };
  writeLocal([proposal, ...all]);
  return proposal;
}

export async function updateProposal(id: string, input: ProposalInput): Promise<Proposal> {
  const payload = {
    recipient_name: tidyName(input.recipient_name),
    custom_message: input.custom_message?.trim() ? input.custom_message.trim() : null,
    personalized_poem: input.personalized_poem.trim(),
    theme: normalizeTheme(input.theme),
    ...normalizeOccasionFields(input),
    updated_at: nowIso(),
  };
  const all = readLocal();
  let updated: Proposal | null = null;
  const next = all.map((p) => {
    if (p.id === id) {
      updated = { ...p, ...payload };
      return updated;
    }
    return p;
  });
  writeLocal(next);
  if (!updated) throw new Error('That proposal no longer exists.');
  return updated;
}

export async function deleteProposal(id: string): Promise<void> {
  writeLocal(readLocal().filter((p) => p.id !== id));
}
