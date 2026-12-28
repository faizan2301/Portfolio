create table public.invites (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  edit_token_hash text unique not null,
  data jsonb not null,
  created_at timestamptz not null default now()
);

alter table public.invites enable row level security;

-- No public policies: only the server secret/service role can read or write.
