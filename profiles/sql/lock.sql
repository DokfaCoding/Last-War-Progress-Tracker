-- Safety rollback. Retain rows, original trigger, policies, admissions and CAS guard.
begin;
set local lock_timeout='4s';
set local search_path='';
lock table public.lwpt_player_progress in access exclusive mode;
create policy lwpt_rollback_lock on public.lwpt_player_progress as restrictive for all to public
 using(false) with check(false);
revoke all on public.lwpt_player_progress from public,anon,authenticated;
revoke all (user_id,revision,payload,updated_at,expected_revision) on public.lwpt_player_progress from public,anon,authenticated;
revoke execute on function public.lwpt_profile_access() from public,anon,authenticated;
revoke all (uid) on lwpt_private.admission from public,anon,authenticated;
revoke usage on schema lwpt_private from public,anon,authenticated;
do $$
declare r text;
begin
 foreach r in array array['anon','authenticated'] loop
 if has_any_column_privilege(r,'public.lwpt_player_progress','select,insert,update')
 or has_table_privilege(r,'public.lwpt_player_progress','delete,truncate')
 or has_function_privilege(r,'public.lwpt_profile_access()','execute')
 then raise exception 'Unexpected inherited grant'; end if;
 end loop;
end $$;
notify pgrst,'reload schema';
commit;
