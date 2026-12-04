import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL || 'https://vgadnumyfovaaemziplc.supabase.co';
const supabasePublishableKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  'sb_publishable_bFiLgKNOo95vPxQQ7PjJ8Q_FWGM9qTQ';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabasePublishableKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabasePublishableKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    })
  : null;

export interface SupabaseSyncStatus {
  connected: boolean;
  schemaReady: boolean;
  projectUrl: string;
  message: string;
}

export async function checkSupabaseSchema(): Promise<SupabaseSyncStatus> {
  if (!supabase) {
    return {
      connected: false,
      schemaReady: false,
      projectUrl: supabaseUrl,
      message: 'Supabase client is not configured.',
    };
  }

  try {
    const { error } = await supabase.from('players').select('id').limit(1);
    if (!error) {
      return {
        connected: true,
        schemaReady: true,
        projectUrl: supabaseUrl,
        message: 'Connected to Supabase with live tables ready.',
      };
    }

    if (error.code === 'PGRST205' || error.message?.includes('schema cache')) {
      return {
        connected: true,
        schemaReady: false,
        projectUrl: supabaseUrl,
        message:
          'Connected to Supabase Auth. Run the organizer SQL setup in Supabase SQL Editor to mirror players & tables.',
      };
    }

    return {
      connected: true,
      schemaReady: false,
      projectUrl: supabaseUrl,
      message: error.message || 'Supabase reachable; using fest floor engine.',
    };
  } catch {
    return {
      connected: false,
      schemaReady: false,
      projectUrl: supabaseUrl,
      message: 'Using fest floor server engine.',
    };
  }
}

export async function mirrorPlayerToSupabase(params: {
  id: string;
  displayName: string;
  handle: string;
  campusHouse: string;
  chips: number;
}): Promise<void> {
  if (!supabase) return;
  try {
    await supabase.from('players').upsert(
      {
        id: params.id,
        display_name: params.displayName,
        handle: params.handle,
        campus_house: params.campusHouse,
        chips: params.chips,
      },
      { onConflict: 'id' }
    );
  } catch {
    // Non-blocking mirror when custom SQL schema has not yet been applied
  }
}

export const SUPABASE_SETUP_SQL = `-- Run in Supabase SQL Editor for live cloud mirroring
create table if not exists public.players (
  id text primary key,
  display_name text not null,
  handle text unique not null,
  campus_house text not null default 'Open Hall',
  chips integer not null default 1000,
  hands_played integer not null default 0,
  hands_won integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.casino_tables (
  id text primary key,
  name text not null,
  game_type text not null,
  min_bet integer not null,
  max_bet integer not null,
  max_seats integer not null,
  occupied_seats integer not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.players enable row level security;
alter table public.casino_tables enable row level security;

create policy "Public read players" on public.players for select using (true);
create policy "Public upsert players" on public.players for insert with check (true);
create policy "Public update players" on public.players for update using (true);
create policy "Public read tables" on public.casino_tables for select using (true);`;
