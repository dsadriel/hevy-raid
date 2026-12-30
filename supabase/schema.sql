-- Hevy Raid database schema (Supabase / Postgres)

create extension if not exists "pgcrypto";

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  hevy_user_id text unique not null,
  display_name text not null,
  avatar_class text not null default 'warrior'
    check (avatar_class in ('warrior', 'mage', 'rogue', 'cleric')),
  avg_workout_volume numeric not null default 0,
  access_token_enc text not null,
  refresh_token_enc text,
  token_expires_at timestamptz,
  last_synced_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists parties (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  invite_code text unique not null,
  owner_user_id uuid references users(id) on delete set null,
  max_members int not null default 10,
  created_at timestamptz not null default now()
);

create table if not exists party_members (
  party_id uuid references parties(id) on delete cascade,
  user_id uuid references users(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (party_id, user_id)
);

create table if not exists raids (
  id uuid primary key default gen_random_uuid(),
  party_id uuid references parties(id) on delete cascade,
  week_start date not null,
  boss_slug text not null
    check (boss_slug in ('lord_plateau', 'skipper_of_legs', 'sir_cardio', 'hydra_of_doms')),
  max_hp int not null,
  current_hp int not null,
  status text not null default 'active'
    check (status in ('active', 'defeated', 'escaped')),
  last_leg_workout_at timestamptz,
  created_at timestamptz not null default now(),
  unique (party_id, week_start)
);

create table if not exists battle_logs (
  id uuid primary key default gen_random_uuid(),
  raid_id uuid references raids(id) on delete cascade,
  user_id uuid references users(id) on delete set null,
  hevy_workout_id text,
  event_type text not null
    check (event_type in ('attack', 'crit', 'boss_heal', 'boss_taunt', 'victory')),
  damage_delta int not null, -- negative = damage to boss, positive = boss heal
  message text not null,
  metadata jsonb not null default '{}'::jsonb,
  occurred_at timestamptz not null,
  created_at timestamptz not null default now(),
  unique (raid_id, hevy_workout_id, event_type)
);

create index if not exists idx_battle_logs_raid_occurred
  on battle_logs (raid_id, occurred_at desc);

create index if not exists idx_party_members_user
  on party_members (user_id);
