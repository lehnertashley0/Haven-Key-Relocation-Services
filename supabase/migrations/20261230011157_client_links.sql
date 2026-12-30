-- A private page link for each client, showing the homes the team shared with them. It works
-- without an account, so the link itself is the key: long, random, and off when the row is deleted.
create table public.client_links (
  id            uuid primary key default gen_random_uuid(),
  profile_id    uuid not null unique references public.relocation_profiles (id) on delete cascade,
  token         text not null unique check (token ~ '^[0-9a-f]{64}$'),
  created_by_id uuid default auth.uid() references auth.users (id) on delete set null,
  created_date  timestamptz not null default now(),
  updated_date  timestamptz not null default now()
);

create index on public.client_links (created_by_id);
create trigger c_touch before update on public.client_links
  for each row execute function private.touch_updated_date();
alter table public.client_links enable row level security;
revoke all on public.client_links from anon, authenticated;
grant select, insert, update, delete on public.client_links to authenticated;
grant all on public.client_links to service_role;
create policy "Admins only" on public.client_links for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- The only thing a visitor holding a link can read. It returns null for an unknown link, and
-- never the client's name, contact details or profile.
create function public.shared_homes(p_token text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(
    (select jsonb_agg(jsonb_build_object(
        'id', p.id, 'title', p.title, 'address', p.address, 'city', p.city, 'state', p.state,
        'zip', p.zip, 'listing_type', p.listing_type, 'price', p.price, 'bedrooms', p.bedrooms,
        'bathrooms', p.bathrooms, 'sqft', p.sqft, 'property_type', p.property_type,
        'listing_source', p.listing_source, 'external_url', p.external_url,
        'availability_verified_date', p.availability_verified_date, 'note', r.note
      ) order by r.created_date desc)
      from public.recommendations r
      join public.properties p on p.id = r.property_id
      where r.customer_email = rp.customer_email and r.status <> 'Rejected' and p.status = 'Published'),
    '[]'::jsonb)
  from public.client_links l
  join public.relocation_profiles rp on rp.id = l.profile_id
  where l.token = p_token;
$$;
revoke all on function public.shared_homes(text) from public;
grant execute on function public.shared_homes(text) to anon, authenticated;
