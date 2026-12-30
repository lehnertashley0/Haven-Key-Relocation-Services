-- A client sees a property only once the team has shared it with them.
-- Before this, anyone signed in could read every published property.
alter policy "Signed-in users read published, admins read all" on public.properties
  using (
    (select private.is_admin())
    or (
      status = 'Published'
      and exists (
        select 1 from public.recommendations r
        where r.property_id = properties.id
          and r.customer_email = (select private.current_email())
      )
    )
  );
alter policy "Signed-in users read published, admins read all" on public.properties
  rename to "Clients read shared properties, admins read all";
