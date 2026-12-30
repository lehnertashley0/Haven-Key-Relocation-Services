-- Rental listing search: a log of what each search used, so the free allowances of the two
-- listing services can't be passed, and the last results, so reopening a search costs nothing.
-- Nothing about a client is kept here.
create table public.listing_searches (
  id            uuid primary key default gen_random_uuid(),
  provider      text not null check (provider in ('listingrail', 'apify')),
  source        text not null,
  criteria      jsonb not null default '{}',
  listings_used integer not null check (listings_used >= 0),
  results       jsonb,
  created_by_id uuid default auth.uid() references auth.users (id) on delete set null,
  created_date  timestamptz not null default now(),
  updated_date  timestamptz not null default now()
);

create index on public.listing_searches (provider, created_date desc);
create index on public.listing_searches (created_by_id);

create trigger c_touch before update on public.listing_searches
  for each row execute function private.touch_updated_date();
alter table public.listing_searches enable row level security;
revoke all on public.listing_searches from anon, authenticated;
grant select, insert, update, delete on public.listing_searches to authenticated;
grant all on public.listing_searches to service_role;
create policy "Admins only" on public.listing_searches for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- Listings each service may return in any 31 days. Listingrail gives 250 free every 30 days.
-- Apify gives $5 a month and this feed costs $3 per 1,000, so 1,200 is $3.60.
create function public.listing_search_cap(p_provider text) returns integer
language sql immutable set search_path = '' as $$
  select case p_provider when 'listingrail' then 240 when 'apify' then 1200 else 0 end;
$$;

create function public.listing_search_usage() returns table (provider text, used integer, cap integer)
language sql stable set search_path = '' as $$
  select p, coalesce(sum(s.listings_used), 0)::integer, public.listing_search_cap(p)
  from unnest(array['listingrail', 'apify']) p
  left join public.listing_searches s
    on s.provider = p and s.created_date > now() - interval '31 days'
  group by p;
$$;

-- Sets listings aside before a search runs and says how many it may ask for. The lock makes two
-- searches started together take turns. Runs as the caller, so the admin-only policy applies.
create function public.reserve_listing_search(
  p_provider text, p_source text, p_criteria jsonb, p_count integer
) returns table (id uuid, granted integer)
language plpgsql set search_path = '' as $$
declare
  allowed integer;
begin
  perform pg_advisory_xact_lock(hashtext('listing_search_' || p_provider));
  select least(greatest(p_count, 0), u.cap - u.used) into allowed
  from public.listing_search_usage() u where u.provider = p_provider;
  if coalesce(allowed, 0) <= 0 then
    return;
  end if;
  -- Old results are out of date, so only the count is kept.
  update public.listing_searches s set results = null
  where s.results is not null and s.created_date < now() - interval '7 days';
  return query
    insert into public.listing_searches (provider, source, criteria, listings_used)
    values (p_provider, p_source, p_criteria, allowed)
    returning listing_searches.id, allowed;
end;
$$;

revoke all on function public.listing_search_cap(text), public.listing_search_usage(),
  public.reserve_listing_search(text, text, jsonb, integer) from public, anon;
grant execute on function public.listing_search_cap(text), public.listing_search_usage(),
  public.reserve_listing_search(text, text, jsonb, integer) to authenticated;
