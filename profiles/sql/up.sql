-- Private pilot only. No principal is admitted by this migration.
begin;
set local lock_timeout='4s';
set local search_path='';
lock table public.lwpt_player_progress in access exclusive mode;
do $$
declare t regclass:='public.lwpt_player_progress'; r text;
begin
 if not (select relrowsecurity and relkind='r' from pg_class where oid=t)
 or (select array_agg(attname::text||':'||atttypid::regtype::text order by attname)
     from pg_attribute where attrelid=t and attnum>0 and not attisdropped and attnotnull)
    is distinct from array['payload:jsonb','revision:bigint','updated_at:timestamp with time zone','user_id:uuid']
 or (select count(*) from pg_attribute where attrelid=t and attnum>0 and not attisdropped)<>4
 or not exists(select from pg_constraint where conrelid=t and contype='p' and pg_get_constraintdef(oid)='PRIMARY KEY (user_id)')
 or not exists(select from pg_constraint where conrelid=t and contype='f' and confrelid='auth.users'::regclass and confdeltype='c' and convalidated)
 or not exists(select from pg_constraint where conrelid=t and contype='c' and convalidated and pg_get_constraintdef(oid) like '%2097152%')
 or not exists(select from pg_constraint where conrelid=t and contype='c' and convalidated and pg_get_constraintdef(oid) like '%500%')
 or not exists(select from pg_constraint where conrelid=t and contype='c' and convalidated and pg_get_constraintdef(oid) like '%revision%')
 or (select count(*) from pg_attrdef d join pg_attribute a on a.attrelid=d.adrelid and a.attnum=d.adnum
     where d.adrelid=t and (a.attname,pg_get_expr(d.adbin,d.adrelid)) in
     (('user_id','auth.uid()'),('revision','1'),('updated_at','now()')))<>3
 or exists(select from pg_constraint where conrelid=t and not convalidated)
 or exists(select from pg_inherits where inhparent=t or inhrelid=t)
 or exists(select from pg_policy where polrelid=t and
   (coalesce(pg_get_expr(polqual,polrelid),'')||coalesce(pg_get_expr(polwithcheck,polrelid),'')) not like '%auth.uid()%')
 or (select count(*) from pg_trigger where tgrelid=t and not tgisinternal)<>1
 or not exists(select from pg_trigger g join pg_proc p on p.oid=g.tgfoid
   where g.tgrelid=t and g.tgfoid='public.lwpt_progress_bump_revision()'::regprocedure
   and p.proconfig @> array['search_path=""'] and g.tgattr::text=''
   and g.tgtype=19 and g.tgenabled in ('O','A') and not p.prosecdef and g.tgqual is null
   and not has_function_privilege('anon',p.oid,'execute') and not has_function_privilege('authenticated',p.oid,'execute'))
 or (select count(*) from pg_policy where polrelid=t)<>3
 or (select count(distinct polcmd) from pg_policy where polrelid=t and polpermissive and polcmd in ('r','a','w')
     and polroles=array['authenticated'::regrole::oid])<>3
 or exists(select from pg_roles where rolname in ('authenticated','anon') and
   pg_has_role(oid,(select relowner from pg_class where oid=t),'member'))
 or exists(select from pg_proc where pronamespace='public'::regnamespace and proname='lwpt_profile_access')
 or exists(select from pg_roles where rolname in ('anon','authenticated') and (rolsuper or rolbypassrls))
 or has_any_column_privilege('anon',t,'select,insert,update')
 or not has_table_privilege('authenticated',t,'select')
 or not has_column_privilege('authenticated',t,'payload','insert')
 or not has_column_privilege('authenticated',t,'payload','update')
 then raise exception 'Unexpected baseline. Stop and review catalog.'; end if;
 foreach r in array array['anon','authenticated'] loop
   if has_table_privilege(r,t,'delete,truncate,trigger,insert,update')
     or exists(select from pg_attribute where attrelid=t and attnum>0 and not attisdropped and attname<>'payload'
        and has_column_privilege(r,t,attname,'insert,update'))
   then raise exception 'Unexpected privileges'; end if;
 end loop;
end $$;

create schema lwpt_private;
revoke all on schema lwpt_private from public,anon,authenticated;
grant usage on schema lwpt_private to authenticated;
create table lwpt_private.admission(uid uuid primary key);
revoke all on lwpt_private.admission from public,anon,authenticated;
alter table lwpt_private.admission enable row level security;
create policy self_only on lwpt_private.admission for select to authenticated using(uid=(select auth.uid()));
grant select(uid) on lwpt_private.admission to authenticated;

-- Administrative write only. Check confirmation in Auth, never trust client metadata.
create function lwpt_private.check_admission() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if not exists (select from auth.users where id=new.uid and email_confirmed_at is not null
   and is_anonymous is false and deleted_at is null and (banned_until is null or banned_until<=now()))
 then raise exception 'Admission refused' using errcode='42501'; end if;
 return new;
end $$;
revoke execute on function lwpt_private.check_admission() from public,anon,authenticated;
create trigger check_admission before insert or update on lwpt_private.admission
for each row execute function lwpt_private.check_admission();

create function public.lwpt_profile_access() returns uuid language sql stable security invoker set search_path='' as $$
 select uid from lwpt_private.admission where uid=auth.uid() and auth.jwt()->>'is_anonymous'='false'
$$;
revoke execute on function public.lwpt_profile_access() from public,anon,authenticated;
grant execute on function public.lwpt_profile_access() to authenticated;
create policy lwpt_admitted on public.lwpt_player_progress as restrictive for all to authenticated
 using(user_id=(select public.lwpt_profile_access()))
 with check(user_id=(select public.lwpt_profile_access()));

alter table public.lwpt_player_progress add column expected_revision text check(expected_revision is null);
create function lwpt_private.require_revision() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if new.expected_revision is null then raise sqlstate 'PT400' using message='Revision required'; end if;
 if new.expected_revision collate "C" <> old.revision::text then raise sqlstate 'PT409' using message='Revision conflict'; end if;
 new.expected_revision:=null;
 return new;
end $$;
revoke execute on function lwpt_private.require_revision() from public,anon,authenticated;
create trigger lwpt_require_revision before update on public.lwpt_player_progress
 for each row execute function lwpt_private.require_revision();
-- Existing trigger remains solely responsible for increment and timestamp.
grant update(expected_revision) on public.lwpt_player_progress to authenticated;
notify pgrst,'reload schema';
commit;
