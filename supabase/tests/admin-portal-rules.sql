-- Run after access-rules.sql, on the same scratch database. It uses that file's accounts and t_fails().
\set ON_ERROR_STOP on
reset role;
set role authenticated; set request.uid='00000000-0000-0000-0000-00000000000a';
insert into tasks(title,profile_id) select 'T',id from relocation_profiles;
insert into appointments(title,starts_at) values('A',now());
insert into partners(name) values('P');
insert into client_activities(profile_id,body) select id,'secret' from relocation_profiles;
insert into saved_replies(title,body) values('S','B');
update tasks set status='Done';
do $$ begin assert (select count(*) from tasks where status='Done')=1,'admin tasks'; end $$;
-- the client the task is about sees and changes nothing
set request.uid='00000000-0000-0000-0000-00000000000b';
do $$ declare t text; n int; begin
  foreach t in array array['tasks','appointments','partners','client_activities','saved_replies'] loop
    execute format('select count(*) from %I',t) into n; assert n=0, t||' readable by client';
    execute format('delete from %I',t); get diagnostics n = row_count; assert n=0, t||' deletable by client';
  end loop;
end $$;
select t_fails(q) from unnest(array[
$q$insert into tasks(title) values('x')$q$,
$q$insert into appointments(title,starts_at) values('x',now())$q$,
$q$insert into partners(name) values('x')$q$,
$q$insert into client_activities(profile_id,body) select id,'x' from relocation_profiles$q$,
$q$insert into saved_replies(title,body) values('x','x')$q$]) q;
set role anon; set request.uid='';
select t_fails('select * from '||t) from unnest(array['tasks','appointments','partners','client_activities','saved_replies']) t;
select t_fails($q$insert into tasks(title) values('x')$q$);
\echo ALL PASSED
