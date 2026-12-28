-- Review only. Apply as the controlled database owner after backup and explicit approval.
begin;
set local search_path='';
set local lock_timeout='4s';
lock table public.lwpt_player_progress in access exclusive mode;
do $$
declare
 t regclass:='public.lwpt_player_progress'::regclass;
 f regprocedure:='public.lwpt_profile_access()'::regprocedure;
begin
 if current_user <> 'postgres' or
   not exists(select from pg_class where oid=t and relrowsecurity and relowner=current_user::regrole)
   or not exists(select from pg_proc where oid=f and proowner=current_user::regrole
      and not prosecdef and prorettype='uuid'::regtype and proconfig @> array['search_path=""']
      and regexp_replace(prosrc,'[[:space:]]','','g') =
        $body$selectuidfromlwpt_private.admissionwhereuid=auth.uid()andauth.jwt()->>'is_anonymous'='false'$body$)
   or has_function_privilege('anon',f,'execute') or not has_function_privilege('authenticated',f,'execute')
   or has_any_column_privilege('anon',t,'select,insert,update')
   or has_table_privilege('authenticated',t,'insert,update,delete,truncate,trigger')
   or has_column_privilege('authenticated',t,'user_id','insert,update')
   or has_column_privilege('authenticated',t,'revision','insert,update')
   or not has_column_privilege('authenticated',t,'expected_revision','update')
   or not exists(select from pg_policy where polrelid=t and polname='lwpt_admitted'
       and not polpermissive and polcmd='*' and polroles=array['authenticated'::regrole::oid]
       and pg_get_expr(polqual,polrelid) like '%user_id%lwpt_profile_access()%'
       and pg_get_expr(polwithcheck,polrelid) like '%user_id%lwpt_profile_access()%')
   or (select count(*) from pg_trigger where tgrelid=t and not tgisinternal and tgenabled='O' and tgtype=19
       and tgfoid in ('public.lwpt_progress_bump_revision()'::regprocedure,'lwpt_private.require_revision()'::regprocedure))<>2
   or not has_schema_privilege('authenticated','lwpt_private','usage')
   or has_schema_privilege('authenticated','lwpt_private','create')
   or has_schema_privilege('anon','lwpt_private','usage')
 then raise exception 'Unexpected pilot contract'; end if;
end $$;

-- Keep the exposed RPC invoker-only. This private no-argument function reads
-- Auth status without granting clients access to Auth tables or arbitrary IDs.
create function lwpt_private.confirmed_session_uid() returns uuid
language sql stable security definer set search_path=''
begin atomic
 select u.id from auth.users u join auth.sessions s on s.user_id=u.id
 where u.id=auth.uid() and auth.jwt()->>'is_anonymous'='false'
 and s.id=(auth.jwt()->>'session_id')::uuid
 and (s.not_after is null or s.not_after>now())
 and u.email_confirmed_at is not null and nullif(btrim(u.email),'') is not null
 and u.is_anonymous is false and u.deleted_at is null
 and (u.banned_until is null or u.banned_until<=now());
end;
revoke all on function lwpt_private.confirmed_session_uid() from public,anon,authenticated,service_role;
grant execute on function lwpt_private.confirmed_session_uid() to authenticated;

create or replace function public.lwpt_profile_access() returns uuid language sql stable security invoker set search_path='' as $$
 select lwpt_private.confirmed_session_uid()
$$;
-- No table, column, exposed RPC grant or policy changes. Keep admission for rollback.
notify pgrst,'reload schema';
commit;
