-- Synthetic fixture only. Never apply to a linked project.
create table public.sample_progress (
 user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
 revision bigint not null default 1 check (revision > 0),
 updated_at timestamptz not null default clock_timestamp(),
 payload jsonb not null check ((
   jsonb_typeof(payload)='object' and payload->>'version'='1'
   and jsonb_typeof(payload->'heroes')='array'
   and jsonb_array_length(payload->'heroes')<=500
   and octet_length(payload::text)<=2097152
 ) is true)
);
alter table public.sample_progress enable row level security;
revoke all on public.sample_progress from public,anon,authenticated;
grant select,insert(payload),update(payload) on public.sample_progress to authenticated;
create policy own_profile on public.sample_progress for all to authenticated
 using ((select auth.uid())=user_id and not coalesce((select auth.jwt()->>'is_anonymous')::boolean,false))
 with check ((select auth.uid())=user_id and not coalesce((select auth.jwt()->>'is_anonymous')::boolean,false));
create function public.sample_revision() returns trigger language plpgsql security invoker
 set search_path='' as $$
begin
 new.revision := old.revision+1;
 new.updated_at := clock_timestamp();
 return new;
end
$$;
revoke execute on function public.sample_revision() from public,anon,authenticated;
create trigger bump before update on public.sample_progress
 for each row execute function public.sample_revision();
