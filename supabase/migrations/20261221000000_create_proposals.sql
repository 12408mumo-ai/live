-- ============================================================================
-- Golden Proposal — proposals table, Row Level Security, and public RPCs
-- ============================================================================
-- Run this once in your Supabase project:
--   Dashboard → SQL Editor → New query → paste this file → Run
-- (or `supabase db push` if you use the Supabase CLI).
--
-- Security model:
--   * `proposals` is protected by RLS. Signed-in owners can only ever touch
--     their own rows. Anonymous visitors have NO direct access to the table.
--   * Recipients use three narrow SECURITY DEFINER functions instead:
--       get_public_proposal(slug)      → only name/message/poem/slug
--       mark_proposal_opened(slug)     → stamps opened_at once (idempotent)
--       record_proposal_response(...)  → records the first yes/no only
--     These functions cannot read the admin list, any other proposal,
--     owner ids, or modify names/poems.
--   * The frontend only ever uses the anon/publishable key. Never expose
--     the service_role key in browser code.
-- ============================================================================

create extension if not exists pgcrypto;

create table if not exists public.proposals (
  id                uuid primary key default gen_random_uuid(),
  owner_id          uuid not null default auth.uid() references auth.users (id) on delete cascade,
  recipient_name    text not null check (char_length(btrim(recipient_name)) between 1 and 80),
  custom_message    text check (custom_message is null or char_length(custom_message) <= 600),
  personalized_poem text not null check (char_length(personalized_poem) between 1 and 4000),
  unique_slug       text not null unique check (unique_slug ~ '^[a-z0-9][a-z0-9-]{2,60}$'),
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  opened_at         timestamptz,
  response          text check (response is null or response in ('yes', 'no')),
  response_at       timestamptz
);

create index if not exists proposals_owner_created_idx
  on public.proposals (owner_id, created_at desc);

comment on table public.proposals is
  'Personalized romantic proposals. Owner-only via RLS; recipients access data exclusively through the get_public_proposal / mark_proposal_opened / record_proposal_response RPCs.';

-- ------------------------------------------------------------ updated_at --
create or replace function public.set_proposals_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists proposals_set_updated_at on public.proposals;
create trigger proposals_set_updated_at
  before update on public.proposals
  for each row execute function public.set_proposals_updated_at();

-- --------------------------------------------------------------- RLS --
alter table public.proposals enable row level security;

drop policy if exists "Owners can read their own proposals" on public.proposals;
create policy "Owners can read their own proposals"
  on public.proposals for select
  to authenticated
  using (auth.uid() = owner_id);

drop policy if exists "Owners can insert their own proposals" on public.proposals;
create policy "Owners can insert their own proposals"
  on public.proposals for insert
  to authenticated
  with check (auth.uid() = owner_id);

drop policy if exists "Owners can update their own proposals" on public.proposals;
create policy "Owners can update their own proposals"
  on public.proposals for update
  to authenticated
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

drop policy if exists "Owners can delete their own proposals" on public.proposals;
create policy "Owners can delete their own proposals"
  on public.proposals for delete
  to authenticated
  using (auth.uid() = owner_id);

-- Anonymous clients: no table privileges at all (RLS + grants belt-and-braces).
revoke all on table public.proposals from anon;
grant select, insert, update, delete on table public.proposals to authenticated;

-- ------------------------------------------------- public recipient RPCs --
create or replace function public.get_public_proposal(p_slug text)
returns table (
  recipient_name    text,
  custom_message    text,
  personalized_poem text,
  unique_slug       text
)
language sql
stable
security definer
set search_path = public
as $$
  select
    p.recipient_name,
    p.custom_message,
    p.personalized_poem,
    p.unique_slug
  from public.proposals as p
  where p.unique_slug = p_slug
  limit 1;
$$;

create or replace function public.mark_proposal_opened(p_slug text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.proposals as p
  set opened_at = coalesce(p.opened_at, now()),
      updated_at = now()
  where p.unique_slug = p_slug;
end;
$$;

create or replace function public.record_proposal_response(p_slug text, p_response text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_response not in ('yes', 'no') then
    raise exception 'Invalid response value' using errcode = '22023';
  end if;

  -- First answer wins: an anonymous visitor can never flip or rewrite it.
  update public.proposals as p
  set response = p_response,
      response_at = now(),
      updated_at = now()
  where p.unique_slug = p_slug
    and p.response is null;
end;
$$;

revoke execute on function public.get_public_proposal(text) from public;
revoke execute on function public.mark_proposal_opened(text) from public;
revoke execute on function public.record_proposal_response(text, text) from public;

grant execute on function public.get_public_proposal(text) to anon, authenticated;
grant execute on function public.mark_proposal_opened(text) to anon, authenticated;
grant execute on function public.record_proposal_response(text, text) to anon, authenticated;
