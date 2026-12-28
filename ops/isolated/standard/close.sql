-- Close signups separately. Restore the pilot gate without deleting any profile.
begin;
set local search_path='';
set local lock_timeout='4s';
lock table public.lwpt_player_progress in access exclusive mode;
do $$
begin
 if current_user<>'postgres' or not exists(select from pg_proc where oid='public.lwpt_profile_access()'::regprocedure
   and not prosecdef and btrim(prosrc,E' \n\t')='select lwpt_private.confirmed_session_uid()')
   or not exists(select from pg_policy where polrelid='public.lwpt_player_progress'::regclass
     and polname='lwpt_admitted' and not polpermissive)
 then raise exception 'Unexpected gate, review before rollback'; end if;
end $$;
create or replace function public.lwpt_profile_access() returns uuid language sql stable security invoker set search_path='' as $$
 select uid from lwpt_private.admission where uid=auth.uid() and auth.jwt()->>'is_anonymous'='false'
$$;
drop function lwpt_private.confirmed_session_uid();
notify pgrst,'reload schema';
commit;
