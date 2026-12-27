-- Synthetic fixture only. Never apply to a linked project.
create table public.sample_progress (
 user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
 revision bigint not null default 1 check (revision > 0),
 -- Transient write input only. A PATCH omitting this field inherits NULL.
 expected_revision text check (expected_revision is null),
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
grant select,insert(payload),update(payload,expected_revision) on public.sample_progress to authenticated;
create policy own_profile on public.sample_progress for all to authenticated
 using ((select auth.uid())=user_id and not coalesce((select auth.jwt()->>'is_anonymous')::boolean,false))
 with check ((select auth.uid())=user_id and not coalesce((select auth.jwt()->>'is_anonymous')::boolean,false));
create function public.sample_revision() returns trigger language plpgsql security invoker
 set search_path='' as $$
begin
 -- OLD is the locked row, including a concurrent winner's revision.
 if new.expected_revision is null then
   raise sqlstate 'PT400' using message='revision required';
 end if;
 if new.expected_revision collate "C" <> old.revision::text then
   raise sqlstate 'PT409' using message='revision conflict';
 end if;
 new.expected_revision := null;
 new.revision := old.revision+1;
 new.updated_at := clock_timestamp();
 return new;
end
$$;
revoke execute on function public.sample_revision() from public,anon,authenticated;
create trigger bump before update on public.sample_progress
 for each row execute function public.sample_revision();
