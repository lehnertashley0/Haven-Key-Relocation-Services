-- Haven & Key Relocation Services: database for the site copied from Base44.
-- Column names match the Base44 entities, so the site's code can keep using them.
-- "Admin" means profiles.role = 'admin' (the relocation team). Everyone else is a client.

-- ---------------------------------------------------------------------------
-- Accounts
-- ---------------------------------------------------------------------------
create table public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  email         text,
  full_name     text,
  role          text not null default 'user' check (role in ('admin', 'user')),
  created_date  timestamptz not null default now(),
  updated_date  timestamptz not null default now()
);

-- Helpers live in a schema that the public API does not expose.
create schema private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create function private.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles where id = (select auth.uid()) and role = 'admin'
  );
$$;

-- Records are matched to clients by email, so only a confirmed address counts.
create function private.current_email() returns text
language sql stable security definer set search_path = '' as $$
  select lower(email) from auth.users
  where id = (select auth.uid()) and email_confirmed_at is not null;
$$;

revoke all on function private.is_admin(), private.current_email() from public;
grant execute on function private.is_admin(), private.current_email() to authenticated;

create function private.touch_updated_date() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_date := now();
  return new;
end;
$$;

create function private.normalize_customer_email() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.customer_email := lower(trim(new.customer_email));
  return new;
end;
$$;

-- Every new sign-up gets a profile. The role is always 'user': sign-up data is
-- supplied by the visitor, so it is never read for the role.
create function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    lower(new.email),
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

create function private.handle_user_email_change() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.profiles set email = lower(new.email) where id = new.id;
  return new;
end;
$$;

create trigger on_auth_user_email_changed
  after update of email on auth.users
  for each row when (old.email is distinct from new.email)
  execute function private.handle_user_email_change();

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------
create table public.specialists (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  title         text,
  email         text,
  phone         text,
  photo_url     text,
  bio           text,
  regions       text[] not null default '{}',
  active        boolean not null default true,
  created_by_id uuid default auth.uid() references auth.users (id) on delete set null,
  created_date  timestamptz not null default now(),
  updated_date  timestamptz not null default now()
);

create table public.properties (
  id                         uuid primary key default gen_random_uuid(),
  title                      text not null,
  address                    text,
  city                       text not null,
  state                      text not null,
  zip                        text,
  listing_type               text not null check (listing_type in ('Rent', 'Buy')),
  price                      numeric not null,
  bedrooms                   numeric,
  bathrooms                  numeric,
  sqft                       numeric,
  property_type              text check (property_type in
    ('Single-family home', 'Townhome', 'Condo', 'Apartment', 'Duplex', 'Multi-family')),
  description                text,
  photos                     text[] not null default '{}',
  listing_source             text,
  external_url               text,
  specialist_notes           text,
  availability_verified_date date,
  status                     text not null default 'Draft'
    check (status in ('Draft', 'Published', 'Archived')),
  is_sample                  boolean not null default false,
  added_by                   text,
  created_by_id              uuid default auth.uid() references auth.users (id) on delete set null,
  created_date               timestamptz not null default now(),
  updated_date               timestamptz not null default now()
);

create table public.relocation_profiles (
  id                     uuid primary key default gen_random_uuid(),
  customer_email         text not null,
  customer_name          text not null,
  phone                  text,
  current_city           text,
  current_state          text,
  destination_city       text,
  destination_state      text,
  preferred_zip_codes    text,
  relocation_date        date,
  move_type              text check (move_type in ('Rent', 'Buy')),
  max_budget             numeric,
  bedrooms               numeric,
  bathrooms              numeric,
  property_type          text check (property_type in
    ('Any', 'Single-family home', 'Townhome', 'Condo', 'Apartment', 'Duplex', 'Multi-family')),
  min_sqft               numeric,
  has_pets               boolean not null default false,
  pet_details            text,
  parking_requirements   text,
  desired_neighborhoods  text,
  additional_preferences text,
  specialist_id          uuid references public.specialists (id) on delete set null,
  specialist_name        text,
  stage                  text not null default 'New profile' check (stage in
    ('New profile', 'In research', 'Recommendations sent', 'Touring',
     'Offer or application', 'Closed')),
  profile_complete       boolean not null default false,
  created_by_id          uuid default auth.uid() references auth.users (id) on delete set null,
  created_date           timestamptz not null default now(),
  updated_date           timestamptz not null default now()
);

-- Internal team notes. In Base44 this was relocation_profiles.admin_notes, which
-- the client could read through the API. Its own table keeps it to the team.
create table public.relocation_profile_notes (
  profile_id   uuid primary key references public.relocation_profiles (id) on delete cascade,
  admin_notes  text not null default '',
  updated_date timestamptz not null default now()
);

create table public.recommendations (
  id              uuid primary key default gen_random_uuid(),
  property_id     uuid not null references public.properties (id) on delete cascade,
  customer_email  text not null,
  customer_name   text,
  specialist_name text,
  note            text,
  status          text not null default 'Recommended'
    check (status in ('Recommended', 'Saved', 'Interested', 'Rejected')),
  sent_date       date default current_date,
  created_by_id   uuid default auth.uid() references auth.users (id) on delete set null,
  created_date    timestamptz not null default now(),
  updated_date    timestamptz not null default now()
);

create table public.messages (
  id             uuid primary key default gen_random_uuid(),
  customer_email text not null,
  customer_name  text,
  sender_role    text not null check (sender_role in ('Customer', 'Specialist')),
  sender_name    text,
  body           text not null,
  read           boolean not null default false,
  created_by_id  uuid default auth.uid() references auth.users (id) on delete set null,
  created_date   timestamptz not null default now(),
  updated_date   timestamptz not null default now()
);

create table public.notifications (
  id             uuid primary key default gen_random_uuid(),
  customer_email text not null,
  title          text not null,
  body           text,
  type           text not null default 'System'
    check (type in ('Recommendation', 'Message', 'Status', 'System')),
  read           boolean not null default false,
  link           text,
  created_by_id  uuid default auth.uid() references auth.users (id) on delete set null,
  created_date   timestamptz not null default now(),
  updated_date   timestamptz not null default now()
);

-- Anyone can submit the contact form, so lengths are capped.
create table public.contact_messages (
  id            uuid primary key default gen_random_uuid(),
  name          text not null check (length(name) between 1 and 200),
  email         text not null check (length(email) between 3 and 320),
  phone         text check (length(phone) <= 50),
  message       text not null check (length(message) between 1 and 5000),
  status        text not null default 'New' check (status in ('New', 'Replied', 'Archived')),
  created_by_id uuid default auth.uid() references auth.users (id) on delete set null,
  created_date  timestamptz not null default now(),
  updated_date  timestamptz not null default now()
);

create index on public.properties (status, created_date desc);
create index on public.relocation_profiles (customer_email, updated_date desc);
create index on public.relocation_profiles (specialist_id);
create index on public.recommendations (customer_email, created_date desc);
create index on public.recommendations (property_id);
create index on public.messages (customer_email, created_date);
create index on public.notifications (customer_email, created_date desc);
create index on public.contact_messages (created_date desc);

-- ---------------------------------------------------------------------------
-- What a client may change on their own rows. The team is not limited, and
-- neither is the SQL editor or a server key (auth.uid() is null there; the
-- anonymous role has no access to these tables).
-- ---------------------------------------------------------------------------
create function private.guard_client_relocation_profile() returns trigger
language plpgsql set search_path = '' as $$
begin
  if auth.uid() is null or private.is_admin() then
    return new;
  end if;
  if tg_op = 'INSERT' then
    new.customer_email := private.current_email();
    new.created_by_id := auth.uid();
    new.stage := 'New profile';
    new.specialist_name :=
      (select name from public.specialists where id = new.specialist_id and active);
    if new.specialist_name is null then
      new.specialist_id := null;
    end if;
  else
    new.id := old.id;
    new.customer_email := old.customer_email;
    new.created_by_id := old.created_by_id;
    new.created_date := old.created_date;
    new.stage := old.stage;
    new.specialist_id := old.specialist_id;
    new.specialist_name := old.specialist_name;
  end if;
  return new;
end;
$$;

create function private.guard_client_recommendation() returns trigger
language plpgsql set search_path = '' as $$
declare
  requested text := new.status;
begin
  if auth.uid() is null or private.is_admin() then
    return new;
  end if;
  new := old;
  new.status := requested;
  return new;
end;
$$;

create function private.guard_client_read_flag() returns trigger
language plpgsql set search_path = '' as $$
declare
  requested boolean := new.read;
begin
  if auth.uid() is null or private.is_admin() then
    return new;
  end if;
  new := old;
  new.read := requested;
  return new;
end;
$$;

-- Triggers on one table run in name order: a_ normalizes, b_ guards, c_ stamps.
create trigger a_normalize before insert or update on public.relocation_profiles
  for each row execute function private.normalize_customer_email();
create trigger a_normalize before insert or update on public.recommendations
  for each row execute function private.normalize_customer_email();
create trigger a_normalize before insert or update on public.messages
  for each row execute function private.normalize_customer_email();
create trigger a_normalize before insert or update on public.notifications
  for each row execute function private.normalize_customer_email();

create trigger b_guard before insert or update on public.relocation_profiles
  for each row execute function private.guard_client_relocation_profile();
create trigger b_guard before update on public.recommendations
  for each row execute function private.guard_client_recommendation();
create trigger b_guard before update on public.messages
  for each row execute function private.guard_client_read_flag();
create trigger b_guard before update on public.notifications
  for each row execute function private.guard_client_read_flag();

do $$
declare t text;
begin
  foreach t in array array['profiles', 'specialists', 'properties', 'relocation_profiles',
    'relocation_profile_notes', 'recommendations', 'messages', 'notifications', 'contact_messages']
  loop
    execute format('create trigger c_touch before update on public.%I
      for each row execute function private.touch_updated_date()', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant all on public.%I to service_role', t);
  end loop;
end;
$$;

-- ---------------------------------------------------------------------------
-- Access rules
-- ---------------------------------------------------------------------------
-- profiles: read your own, change only your name. Roles are set in the SQL editor.
grant select on public.profiles to authenticated;
grant update (full_name) on public.profiles to authenticated;
create policy "Read own profile, admins read all" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select private.is_admin()));
create policy "Update own name" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- specialists
grant select, insert, update, delete on public.specialists to authenticated;
create policy "Signed-in users read specialists" on public.specialists for select to authenticated
  using (true);
create policy "Admins add specialists" on public.specialists for insert to authenticated
  with check ((select private.is_admin()));
create policy "Admins change specialists" on public.specialists for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admins delete specialists" on public.specialists for delete to authenticated
  using ((select private.is_admin()));

-- properties
grant select, insert, update, delete on public.properties to authenticated;
create policy "Signed-in users read published, admins read all" on public.properties
  for select to authenticated
  using (status = 'Published' or (select private.is_admin()));
create policy "Admins add properties" on public.properties for insert to authenticated
  with check ((select private.is_admin()));
create policy "Admins change properties" on public.properties for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admins delete properties" on public.properties for delete to authenticated
  using ((select private.is_admin()));

-- relocation_profiles
grant select, insert, update, delete on public.relocation_profiles to authenticated;
create policy "Read own relocation profile" on public.relocation_profiles for select to authenticated
  using (created_by_id = (select auth.uid())
    or customer_email = (select private.current_email())
    or (select private.is_admin()));
create policy "Create own relocation profile" on public.relocation_profiles for insert to authenticated
  with check ((created_by_id = (select auth.uid())
      and customer_email = (select private.current_email()))
    or (select private.is_admin()));
create policy "Update own relocation profile" on public.relocation_profiles for update to authenticated
  using (created_by_id = (select auth.uid())
    or customer_email = (select private.current_email())
    or (select private.is_admin()))
  with check (created_by_id = (select auth.uid())
    or customer_email = (select private.current_email())
    or (select private.is_admin()));
create policy "Admins delete relocation profiles" on public.relocation_profiles for delete to authenticated
  using ((select private.is_admin()));

-- relocation_profile_notes: team only
grant select, insert, update, delete on public.relocation_profile_notes to authenticated;
create policy "Admins only" on public.relocation_profile_notes for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- recommendations
grant select, insert, update, delete on public.recommendations to authenticated;
create policy "Read own recommendations" on public.recommendations for select to authenticated
  using (customer_email = (select private.current_email()) or (select private.is_admin()));
create policy "Admins add recommendations" on public.recommendations for insert to authenticated
  with check ((select private.is_admin()));
create policy "Respond to own recommendations" on public.recommendations for update to authenticated
  using (customer_email = (select private.current_email()) or (select private.is_admin()))
  with check (customer_email = (select private.current_email()) or (select private.is_admin()));
create policy "Admins delete recommendations" on public.recommendations for delete to authenticated
  using ((select private.is_admin()));

-- messages: clients write only as themselves
grant select, insert, update, delete on public.messages to authenticated;
create policy "Read own messages" on public.messages for select to authenticated
  using (customer_email = (select private.current_email()) or (select private.is_admin()));
create policy "Send messages" on public.messages for insert to authenticated
  with check ((customer_email = (select private.current_email()) and sender_role = 'Customer')
    or (select private.is_admin()));
create policy "Mark own messages read" on public.messages for update to authenticated
  using (customer_email = (select private.current_email()) or (select private.is_admin()))
  with check (customer_email = (select private.current_email()) or (select private.is_admin()));
create policy "Admins delete messages" on public.messages for delete to authenticated
  using ((select private.is_admin()));

-- notifications
grant select, insert, update, delete on public.notifications to authenticated;
create policy "Read own notifications" on public.notifications for select to authenticated
  using (customer_email = (select private.current_email()) or (select private.is_admin()));
create policy "Admins add notifications" on public.notifications for insert to authenticated
  with check ((select private.is_admin()));
create policy "Mark own notifications read" on public.notifications for update to authenticated
  using (customer_email = (select private.current_email()) or (select private.is_admin()))
  with check (customer_email = (select private.current_email()) or (select private.is_admin()));
create policy "Admins delete notifications" on public.notifications for delete to authenticated
  using ((select private.is_admin()));

-- contact_messages: the public contact form can add, never read
grant insert (name, email, phone, message, status) on public.contact_messages to anon;
grant select, insert, update, delete on public.contact_messages to authenticated;
create policy "Anyone can send a contact message" on public.contact_messages
  for insert to anon, authenticated
  with check (status = 'New' and created_by_id is not distinct from (select auth.uid()));
create policy "Read own contact messages" on public.contact_messages for select to authenticated
  using (created_by_id = (select auth.uid()) or (select private.is_admin()));
create policy "Admins change contact messages" on public.contact_messages for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admins delete contact messages" on public.contact_messages for delete to authenticated
  using ((select private.is_admin()));

-- ---------------------------------------------------------------------------
-- Property photos: anyone can view by link, only admins can add or remove
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('property-photos', 'property-photos', true, 10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif']);

create policy "Admins read property photos" on storage.objects for select to authenticated
  using (bucket_id = 'property-photos' and (select private.is_admin()));
create policy "Admins upload property photos" on storage.objects for insert to authenticated
  with check (bucket_id = 'property-photos' and (select private.is_admin()));
create policy "Admins change property photos" on storage.objects for update to authenticated
  using (bucket_id = 'property-photos' and (select private.is_admin()))
  with check (bucket_id = 'property-photos' and (select private.is_admin()));
create policy "Admins delete property photos" on storage.objects for delete to authenticated
  using (bucket_id = 'property-photos' and (select private.is_admin()));
