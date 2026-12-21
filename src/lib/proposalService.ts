import { supabase, isSupabaseConfigured } from './supabase';
import { generateSlug, generatePoem, tidyName } from './poem';
import type { Proposal, ProposalInput, ProposalResponse, PublicProposal } from './types';

/**
 * Data layer.
 *
 * • Production (Supabase env vars set): proposals live in Postgres.
 *   The admin talks to the `proposals` table under Row Level Security
 *   (owner-only). Recipients never touch the table directly — they use the
 *   narrow SECURITY DEFINER RPCs below, which expose only the fields in
 *   `PublicProposal` and can only stamp opened_at / response.
 * • Demo (no env vars): everything is stored in this browser's localStorage
 *   so the full experience works end-to-end before Supabase is configured.
 *   The UI badges this clearly as "Demo mode".
 */

const DEMO_OWNER_ID = 'demo-owner';
const LOCAL_KEY = 'golden-proposal:proposals:v1';

function uid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function nowIso(): string {
  return new Date().toISOString();
}

/* ---------------------------------------------------------- local (demo) */

function seedLocal(): Proposal[] {
  const twoDaysAgo = new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString();
  const yesterday = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
  const samples: Proposal[] = [
    {
      id: uid(),
      owner_id: DEMO_OWNER_ID,
      recipient_name: 'Amara',
      custom_message: 'For the one whose smile makes ordinary days feel golden.',
      personalized_poem: generatePoem('Amara', 0),
      unique_slug: 'amara-golden1',
      created_at: twoDaysAgo,
      updated_at: twoDaysAgo,
      opened_at: yesterday,
      response: 'yes',
      response_at: yesterday,
    },
    {
      id: uid(),
      owner_id: DEMO_OWNER_ID,
      recipient_name: 'Zuri',
      custom_message: null,
      personalized_poem: generatePoem('Zuri', 1),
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
    /* storage full/blocked — demo mode degrades gracefully */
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
  };
}

/* ------------------------------------------------------------- public API */

function dbError(error: unknown): Error {
  const message =
    error && typeof error === 'object' && 'message' in error
      ? String((error as { message: unknown }).message)
      : 'Something went wrong while talking to the database.';
  return new Error(message);
}

export async function fetchPublicProposal(slug: string): Promise<PublicProposal | null> {
  if (!isSupabaseConfigured || !supabase) {
    const found = localBySlug(slug);
    return found ? toPublic(found) : null;
  }
  const { data, error } = await supabase.rpc('get_public_proposal', { p_slug: slug });
  if (error) throw dbError(error);
  const row = Array.isArray(data) ? data[0] : data;
  return (row as PublicProposal | undefined) ?? null;
}

export async function markProposalOpened(slug: string): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    const all = readLocal();
    const updated = all.map((p) =>
      p.unique_slug === slug && !p.opened_at ? { ...p, opened_at: nowIso(), updated_at: nowIso() } : p,
    );
    writeLocal(updated);
    return;
  }
  const { error } = await supabase.rpc('mark_proposal_opened', { p_slug: slug });
  if (error) throw dbError(error);
}

export async function recordProposalResponse(slug: string, response: ProposalResponse): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    const all = readLocal();
    const updated = all.map((p) =>
      p.unique_slug === slug && !p.response
        ? { ...p, response, response_at: nowIso(), updated_at: nowIso() }
        : p,
    );
    writeLocal(updated);
    return;
  }
  const { error } = await supabase.rpc('record_proposal_response', {
    p_slug: slug,
    p_response: response,
  });
  if (error) throw dbError(error);
}

/* -------------------------------------------------------------- admin API */

export async function listProposals(ownerId: string | null): Promise<Proposal[]> {
  if (!isSupabaseConfigured || !supabase) {
    return readLocal()
      .filter((p) => p.owner_id === DEMO_OWNER_ID)
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
  }
  const { data, error } = await supabase
    .from('proposals')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw dbError(error);
  void ownerId;
  return (data ?? []) as Proposal[];
}

export async function getProposalById(id: string): Promise<Proposal | null> {
  if (!isSupabaseConfigured || !supabase) {
    return readLocal().find((p) => p.id === id) ?? null;
  }
  const { data, error } = await supabase.from('proposals').select('*').eq('id', id).maybeSingle();
  if (error) throw dbError(error);
  return (data as Proposal | null) ?? null;
}

export async function createProposal(input: ProposalInput, ownerId: string | null): Promise<Proposal> {
  const recipient_name = tidyName(input.recipient_name);
  const payload = {
    recipient_name,
    custom_message: input.custom_message?.trim() ? input.custom_message.trim() : null,
    personalized_poem: input.personalized_poem.trim(),
  };

  if (!isSupabaseConfigured || !supabase) {
    const all = readLocal();
    const taken = new Set(all.map((p) => p.unique_slug));
    const stamp = nowIso();
    const proposal: Proposal = {
      id: uid(),
      owner_id: DEMO_OWNER_ID,
      ...payload,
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

  const existing = await listProposals(ownerId);
  const taken = new Set(existing.map((p) => p.unique_slug));
  const unique_slug = generateSlug(recipient_name, (s) => taken.has(s));
  const { data, error } = await supabase
    .from('proposals')
    .insert({ ...payload, unique_slug, owner_id: ownerId })
    .select('*')
    .single();
  if (error) throw dbError(error);
  return data as Proposal;
}

export async function updateProposal(
  id: string,
  input: ProposalInput,
): Promise<Proposal> {
  const payload = {
    recipient_name: tidyName(input.recipient_name),
    custom_message: input.custom_message?.trim() ? input.custom_message.trim() : null,
    personalized_poem: input.personalized_poem.trim(),
    updated_at: nowIso(),
  };

  if (!isSupabaseConfigured || !supabase) {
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

  const { data, error } = await supabase
    .from('proposals')
    .update(payload)
    .eq('id', id)
    .select('*')
    .single();
  if (error) throw dbError(error);
  return data as Proposal;
}

export async function deleteProposal(id: string): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    writeLocal(readLocal().filter((p) => p.id !== id));
    return;
  }
  const { error } = await supabase.from('proposals').delete().eq('id', id);
  if (error) throw dbError(error);
}
