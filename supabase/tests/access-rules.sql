-- Checks the access rules. Scratch database only: it adds and deletes rows.
\set ON_ERROR_STOP on
create function public.t_fails(q text) returns text language plpgsql as $$ begin execute q; raise exception using errcode='ZZ999', message='NOT BLOCKED: '||q; exception when sqlstate 'ZZ999' then raise; when others then return 'blocked: '||sqlerrm; end $$;
insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data) values
('00000000-0000-0000-0000-00000000000a','Admin@x.com',now(),'{"full_name":"Ad Min","role":"admin"}'),
('00000000-0000-0000-0000-00000000000b','bob@x.com',now(),'{}'),
('00000000-0000-0000-0000-00000000000c','cat@x.com',now(),'{}'),
('00000000-0000-0000-0000-00000000000d','bob@x.com',null,'{}');
do $$ begin assert (select count(*) from profiles where role='user')=4,'signup role'; end $$;
update profiles set role='admin' where email='admin@x.com';
-- admin
set role authenticated; set request.uid='00000000-0000-0000-0000-00000000000a';
insert into specialists(id,name) values('10000000-0000-0000-0000-000000000001','Sam');
insert into properties(id,title,city,state,listing_type,price,status) values('20000000-0000-0000-0000-000000000001','P','C','S','Rent',1,'Published'),('20000000-0000-0000-0000-000000000002','D','C','S','Rent',1,'Draft'),('20000000-0000-0000-0000-000000000003','U','C','S','Rent',1,'Published');
insert into recommendations(property_id,customer_email,note) values('20000000-0000-0000-0000-000000000001','Bob@x.com','orig'),('20000000-0000-0000-0000-000000000002','bob@x.com','draft'),('20000000-0000-0000-0000-000000000003','cat@x.com','other client');
insert into notifications(customer_email,title) values('bob@x.com','hi'),('cat@x.com','hi');
insert into messages(customer_email,sender_role,body) values('bob@x.com','Specialist','hello');
insert into storage.objects(bucket_id,name) values('property-photos','a');
-- bob
set request.uid='00000000-0000-0000-0000-00000000000b';
insert into relocation_profiles(customer_email,customer_name,stage,specialist_id,specialist_name) values('cat@x.com','Bob','Closed','10000000-0000-0000-0000-000000000001','Fake');
do $$ begin
assert (select customer_email||stage||specialist_name from relocation_profiles)='bob@x.comNew profileSam','profile guard';
update relocation_profiles set stage='Closed',phone='1';
assert (select stage||phone from relocation_profiles)='New profile1','upd guard';
assert (select string_agg(title,',') from properties)='P','only published and shared with me';
update recommendations set status='Saved',note='hacked';
assert (select status||note from recommendations where property_id::text like '%1')='Savedorig','rec guard';
update messages set read=true,body='x';
assert (select body from messages where read)='hello','msg guard';
insert into messages(customer_email,sender_role,body) values('bob@x.com','Customer','yo');
update notifications set read=true;
assert (select count(*) from notifications)=1,'own notif';
assert (select count(*) from profiles)=1,'own acct';
update profiles set full_name='Bob';
end $$;
select t_fails(q) from unnest(array[
$q$update profiles set role='admin'$q$,
$q$insert into messages(customer_email,sender_role,body) values('bob@x.com','Specialist','fake')$q$,
$q$insert into messages(customer_email,sender_role,body) values('cat@x.com','Customer','fake')$q$,
$q$insert into properties(title,city,state,listing_type,price) values('P','C','S','Rent',1)$q$,
$q$insert into recommendations(property_id,customer_email) values('20000000-0000-0000-0000-000000000001','bob@x.com')$q$,
$q$insert into notifications(customer_email,title) values('cat@x.com','x')$q$,
$q$insert into specialists(name) values('x')$q$,
$q$insert into relocation_profile_notes(profile_id) select id from relocation_profiles$q$,
$q$insert into storage.objects(bucket_id,name) values('property-photos','b')$q$]) q;
insert into contact_messages(name,email,message) values('Bob','bob@x.com','m');
-- unconfirmed account using bob's address sees nothing
set request.uid='00000000-0000-0000-0000-00000000000d';
do $$ begin assert (select count(*) from relocation_profiles)+(select count(*) from messages)+(select count(*) from recommendations)=0,'unconfirmed'; end $$;
-- cat sees nothing of bob's
set request.uid='00000000-0000-0000-0000-00000000000c';
do $$ begin assert (select count(*) from relocation_profiles)+(select count(*) from messages)+(select count(*) from contact_messages)=0,'isolation'; assert (select string_agg(note,',') from recommendations)='other client','own recommendations'; assert (select string_agg(title,',') from properties)='U','own shared properties'; end $$;
-- anon
set role anon; set request.uid='';
insert into contact_messages(name,email,phone,message,status) values('A','a@x.com','','m','New');
select t_fails(q) from unnest(array['select * from contact_messages','select * from properties','select * from profiles','select * from specialists',
$q$insert into contact_messages(name,email,message,status) values('A','a@x.com','m','Replied')$q$]) q;
-- admin again
set role authenticated; set request.uid='00000000-0000-0000-0000-00000000000a';
insert into relocation_profile_notes(profile_id,admin_notes) select id,'n' from relocation_profiles;
update relocation_profiles set stage='Touring';
update contact_messages set status='Replied';
do $$ begin assert (select stage from relocation_profiles)='Touring'; assert (select count(*) from contact_messages where status='Replied')=2; end $$;
delete from properties; delete from specialists;
do $$ begin assert (select count(*) from recommendations)=0; assert (select specialist_id is null from relocation_profiles); end $$;
\echo ALL PASSED
