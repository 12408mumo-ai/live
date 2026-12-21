import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

const looksConfigured = Boolean(
  url && anonKey && !url.includes('YOUR_PROJECT') && !anonKey.includes('your-anon'),
);

/** True only when real Supabase credentials are present in the build env. */
export const isSupabaseConfigured = looksConfigured;

/**
 * Browser client using the anon/publishable key ONLY.
 * The service_role key must never appear in frontend code — Row Level
 * Security (see supabase/migrations) is what protects the data.
 */
export const supabase: SupabaseClient | null = looksConfigured
  ? createClient(url as string, anonKey as string)
  : null;

export const MUSIC_URL = (import.meta.env.VITE_MUSIC_URL as string | undefined) || '';
