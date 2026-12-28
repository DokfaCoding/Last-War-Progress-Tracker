-- Disposable lab only. All roles are synthetic, without login.
begin;
create role anon;
create role authenticated;
create role ticket_writer;
create role ticket_reader;
create schema ticket_lab;
revoke all on schema ticket_lab from public,anon,authenticated;
grant usage on schema ticket_lab to ticket_writer,ticket_reader;
set local search_path = ticket_lab, pg_catalog;
create table counters (
  bucket text primary key, n integer not null check(n>0), expires timestamptz not null
);
create table spent (
  digest text primary key, expires timestamptz not null default now()+interval '10 minutes'
);
create table inbox (
  id uuid primary key, created timestamptz not null default now(),
  kind text not null check(kind in ('bug','idea')),
  title text not null check(length(title) between 3 and 80),
  description text not null check(length(description) between 10 and 1200),
  module text not null check(module in ('','VS','OCR','Drone','PWA')),
  version text not null check(version='' or version ~ '^[0-9]{1,3}(\.[0-9]{1,3}){2}$'),
  device text not null check(device in ('','Android','iOS','Desktop')),
  state text not null default 'new' check(state in ('new','checking','verified','closed')),
  cluster text generated always as (lower(btrim(title))) stored
);
revoke all on all tables in schema ticket_lab from public,anon,authenticated,ticket_writer,ticket_reader;
alter table inbox enable row level security;
alter table counters enable row level security;
alter table spent enable row level security;
alter table inbox force row level security;
alter table counters force row level security;
alter table spent force row level security;
grant select,insert,update(n) on counters to ticket_writer;
grant insert(digest) on spent to ticket_writer;
grant insert(id,kind,title,description,module,version,device) on inbox to ticket_writer;
create policy limit_service on counters to ticket_writer using(true) with check(true);
create policy consume on spent for insert to ticket_writer with check(true);
create policy submit on inbox for insert to ticket_writer with check(state='new');
grant select(id,created,kind,title,description,module,version,device,state,cluster) on inbox to ticket_reader;
create policy triage on inbox for select to ticket_reader using(true);
commit;
