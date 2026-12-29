-- Admin portal: tasks, calendar, partners, client activity and saved replies.
-- All five tables are for the relocation team only. Clients and visitors have no access.

create table public.tasks (
  id            uuid primary key default gen_random_uuid(),
  title         text not null check (length(title) between 1 and 300),
  details       text,
  due_date      date,
  priority      text not null default 'Normal' check (priority in ('High', 'Normal', 'Low')),
  status        text not null default 'Open' check (status in ('Open', 'Done')),
  completed_at  timestamptz,
  profile_id    uuid references public.relocation_profiles (id) on delete cascade,
  specialist_id uuid references public.specialists (id) on delete set null,
  created_by_id uuid default auth.uid() references auth.users (id) on delete set null,
  created_date  timestamptz not null default now(),
  updated_date  timestamptz not null default now()
);

create table public.appointments (
  id               uuid primary key default gen_random_uuid(),
  title            text not null check (length(title) between 1 and 300),
  kind             text not null default 'Call' check (kind in
    ('Call', 'Meeting', 'Home tour', 'Video tour', 'Signing', 'Move day', 'Other')),
  starts_at        timestamptz not null,
  duration_minutes integer not null default 30 check (duration_minutes between 5 and 1440),
  location         text,
  notes            text,
  status           text not null default 'Scheduled'
    check (status in ('Scheduled', 'Completed', 'Cancelled')),
  profile_id       uuid references public.relocation_profiles (id) on delete cascade,
  specialist_id    uuid references public.specialists (id) on delete set null,
  created_by_id    uuid default auth.uid() references auth.users (id) on delete set null,
  created_date     timestamptz not null default now(),
  updated_date     timestamptz not null default now()
);

create table public.partners (
  id            uuid primary key default gen_random_uuid(),
  name          text not null check (length(name) between 1 and 300),
  category      text not null default 'Other' check (category in
    ('Moving company', 'Real estate agent', 'Property manager', 'Mortgage lender', 'Home inspector',
     'Title and escrow', 'Insurance', 'Storage', 'Cleaning', 'Utilities', 'Temporary housing', 'Other')),
  contact_name  text,
  email         text,
  phone         text,
  website       text,
  service_area  text,
  notes         text,
  preferred     boolean not null default false,
  created_by_id uuid default auth.uid() references auth.users (id) on delete set null,
  created_date  timestamptz not null default now(),
  updated_date  timestamptz not null default now()
);

create table public.client_activities (
  id            uuid primary key default gen_random_uuid(),
  profile_id    uuid not null references public.relocation_profiles (id) on delete cascade,
  kind          text not null default 'Note' check (kind in ('Note', 'Call', 'Email', 'Text', 'Meeting')),
  body          text not null check (length(body) between 1 and 10000),
  author_name   text,
  created_by_id uuid default auth.uid() references auth.users (id) on delete set null,
  created_date  timestamptz not null default now(),
  updated_date  timestamptz not null default now()
);

create table public.saved_replies (
  id            uuid primary key default gen_random_uuid(),
  title         text not null check (length(title) between 1 and 200),
  body          text not null check (length(body) between 1 and 5000),
  created_by_id uuid default auth.uid() references auth.users (id) on delete set null,
  created_date  timestamptz not null default now(),
  updated_date  timestamptz not null default now()
);

create index on public.tasks (status, due_date);
create index on public.tasks (profile_id);
create index on public.tasks (specialist_id);
create index on public.appointments (starts_at);
create index on public.appointments (profile_id);
create index on public.appointments (specialist_id);
create index on public.client_activities (profile_id, created_date desc);

do $$
declare t text;
begin
  foreach t in array array['tasks', 'appointments', 'partners', 'client_activities', 'saved_replies']
  loop
    execute format('create trigger c_touch before update on public.%I
      for each row execute function private.touch_updated_date()', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('grant all on public.%I to service_role', t);
    execute format('create policy "Admins only" on public.%I for all to authenticated
      using ((select private.is_admin())) with check ((select private.is_admin()))', t);
  end loop;
end;
$$;
