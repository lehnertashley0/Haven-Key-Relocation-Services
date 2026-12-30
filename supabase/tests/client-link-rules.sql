-- Run after access-rules.sql, on the same scratch database. It uses that file's accounts and t_fails().
\set ON_ERROR_STOP on
reset role;
set role authenticated; set request.uid='00000000-0000-0000-0000-00000000000a';
insert into properties(id,title,city,state,listing_type,price,status) values
 ('20000000-0000-0000-0000-0000000000a1','Shared','C','S','Rent',1,'Published'),
 ('20000000-0000-0000-0000-0000000000a2','Hidden draft','C','S','Rent',1,'Draft'),
 ('20000000-0000-0000-0000-0000000000a3','Someone elses','C','S','Rent',1,'Published');
insert into recommendations(property_id,customer_email) select ('20000000-0000-0000-0000-0000000000a'||n)::uuid, e
 from (values (1,'bob@x.com'),(2,'bob@x.com'),(3,'cat@x.com')) v(n,e);
insert into client_links(profile_id,token) select id, repeat('ab',32) from relocation_profiles where customer_email='bob@x.com';
select t_fails($q$insert into client_links(profile_id,token) select id,'short' from relocation_profiles$q$);
set request.uid='00000000-0000-0000-0000-00000000000b';
do $$ begin assert (select count(*) from client_links)=0,'client reads links'; end $$;
set role anon; set request.uid='';
select t_fails('select * from client_links');
do $$ declare t text; begin
  t := shared_homes(repeat('ab',32))::text;
  assert t like '%Shared%','shared home shows';
  assert t not like '%Hidden%' and t not like '%Someone%','nothing else shows';
  assert t not like '%bob@%','no email';
  assert shared_homes(repeat('cd',32)) is null and shared_homes(null) is null,'unknown link';
end $$;
set role authenticated; set request.uid='00000000-0000-0000-0000-00000000000a';
delete from client_links;
do $$ begin assert shared_homes(repeat('ab',32)) is null,'link off'; end $$;
\echo ALL PASSED
