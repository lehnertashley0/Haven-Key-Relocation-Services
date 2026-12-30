-- Run after access-rules.sql, on the same scratch database. It uses that file's accounts and t_fails().
\set ON_ERROR_STOP on
reset role;
set role authenticated; set request.uid='00000000-0000-0000-0000-00000000000a';
do $$ declare r record; n int; begin
  select * into r from reserve_listing_search('listingrail','zumper','{}',20);
  assert r.granted=20,'full grant';
  update listing_searches set listings_used=7,results='[]' where id=r.id;
  assert (select used from listing_search_usage() where provider='listingrail')=7,'settled';
  select * into r from reserve_listing_search('listingrail','zumper','{}',500);
  assert r.granted=233,'only what is left';
  select count(*) into n from reserve_listing_search('listingrail','zumper','{}',1);
  assert n=0,'stopped at the cap';
  assert (select granted from reserve_listing_search('apify','housingfeed','{}',50))=50,'separate caps';
  update listing_searches set created_date=now()-interval '32 days' where provider='listingrail';
  assert (select granted from reserve_listing_search('listingrail','zumper','{}',20))=20,'frees up again';
  assert (select count(*) from listing_searches where results is not null)=0,'old results cleared';
end $$;
select t_fails($q$insert into listing_searches(provider,source,listings_used) values('other','x',1)$q$);
set request.uid='00000000-0000-0000-0000-00000000000b';
do $$ begin assert (select count(*) from listing_searches)=0,'client reads'; end $$;
select t_fails($q$select * from reserve_listing_search('apify','housingfeed','{}',5)$q$);
set role anon; set request.uid='';
select t_fails('select * from listing_searches');
select t_fails($q$select * from reserve_listing_search('apify','housingfeed','{}',5)$q$);
\echo ALL PASSED
