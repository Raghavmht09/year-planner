-- Year planner: tables, access rules and photo storage.
-- Run once in Supabase: SQL Editor > New query > paste all > Run. Safe to run again.

-- The signed-in person, taken from the verified Clerk token
create or replace function public.me() returns text
language sql stable set search_path = '' as $$ select nullif(auth.jwt() ->> 'sub', '') $$;

create table if not exists public.docs (
  owner      text not null default public.me(),
  id         text not null check (char_length(id) between 1 and 120),
  data       jsonb not null check (jsonb_typeof(data) = 'object' and pg_column_size(data) < 300000),
  shared     boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (owner, id),
  -- Only goals and money goals can ever be shared. Days, mood, habits and wins cannot.
  constraint only_goals_shared check (not shared or coalesce(data ->> 'kind', '') in ('goal', 'money'))
);

-- Two linked people: one row in each direction, one partner each
create table if not exists public.pairs (
  owner        text primary key,
  partner      text not null unique,
  partner_name text not null default 'Partner',
  check (owner <> partner)
);

create table if not exists public.invites (
  code       text primary key,
  owner      text not null unique,
  owner_name text not null default 'Partner',
  expires_at timestamptz not null default now() + interval '7 days'
);

alter table public.docs    enable row level security;
alter table public.pairs   enable row level security;
alter table public.invites enable row level security;

revoke all on public.docs, public.pairs, public.invites from anon, authenticated;
grant select, insert, update, delete on public.docs to authenticated;
grant select on public.pairs to authenticated;

drop policy if exists "own: read"   on public.docs;
drop policy if exists "own: add"    on public.docs;
drop policy if exists "own: change" on public.docs;
drop policy if exists "own: delete" on public.docs;
drop policy if exists "shared: read"   on public.docs;
drop policy if exists "shared: change" on public.docs;
drop policy if exists "pair: read" on public.pairs;

create policy "own: read"   on public.docs for select to authenticated using (owner = (select public.me()));
create policy "own: add"    on public.docs for insert to authenticated with check (owner = (select public.me()));
create policy "own: change" on public.docs for update to authenticated using (owner = (select public.me())) with check (owner = (select public.me()));
create policy "own: delete" on public.docs for delete to authenticated using (owner = (select public.me()));
create policy "pair: read"  on public.pairs for select to authenticated using (owner = (select public.me()));
create policy "shared: read" on public.docs for select to authenticated
  using (shared and owner = (select partner from public.pairs where pairs.owner = (select public.me())));
create policy "shared: change" on public.docs for update to authenticated
  using (shared and owner = (select partner from public.pairs where pairs.owner = (select public.me())))
  with check (shared and owner = (select partner from public.pairs where pairs.owner = (select public.me())));

-- A partner can tick and edit a shared goal, but not re-label, move or unshare it
create or replace function public.guard_doc() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.owner <> old.owner or new.id <> old.id then raise exception 'owner and id cannot change'; end if;
  if public.me() is distinct from old.owner then
    new.shared := old.shared;
    if (new.data ->> 'kind') is distinct from (old.data ->> 'kind') then raise exception 'kind cannot change'; end if;
    -- photos stay the owner's choice, so editing a goal can never unlock another photo
    new.data := (new.data - 'photos') || case when old.data ? 'photos' then jsonb_build_object('photos', old.data -> 'photos') else '{}'::jsonb end;
  end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists guard_doc on public.docs;
create trigger guard_doc before update on public.docs for each row execute function public.guard_doc();

-- Linking two people with a one-time code
create or replace function public.make_invite(my_name text) returns text
language plpgsql security definer set search_path = '' as $$
declare who text := public.me(); c text := replace(gen_random_uuid()::text, '-', '');
begin
  if who is null then raise exception 'sign in first'; end if;
  if exists (select 1 from public.pairs where owner = who) then raise exception 'already linked'; end if;
  delete from public.invites where owner = who or expires_at < now();
  insert into public.invites (code, owner, owner_name) values (c, who, left(coalesce(nullif(trim(my_name), ''), 'Partner'), 60));
  return c;
end $$;

create or replace function public.accept_invite(invite text, my_name text) returns text
language plpgsql security definer set search_path = '' as $$
declare who text := public.me(); i public.invites;
begin
  if who is null then raise exception 'sign in first'; end if;
  delete from public.invites where code = invite and expires_at > now() and owner <> who returning * into i;
  if i.code is null then raise exception 'this link has expired or was already used'; end if;
  if exists (select 1 from public.pairs where owner in (who, i.owner)) then raise exception 'already linked'; end if;
  insert into public.pairs (owner, partner, partner_name) values
    (who, i.owner, i.owner_name), (i.owner, who, left(coalesce(nullif(trim(my_name), ''), 'Partner'), 60));
  return i.owner_name;
end $$;

create or replace function public.unlink_partner() returns void
language sql security definer set search_path = '' as $$ delete from public.pairs where owner = public.me() or partner = public.me() $$;

revoke all on function public.make_invite(text), public.accept_invite(text, text), public.unlink_partner() from public, anon;
grant execute on function public.make_invite(text), public.accept_invite(text, text), public.unlink_partner() to authenticated;

-- Private photos: <person>/<random>.jpg
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', false, 5242880, array['image/jpeg', 'image/png', 'image/webp']) on conflict (id) do update set public = false;
drop policy if exists "photos: read own"    on storage.objects;
drop policy if exists "photos: add own"     on storage.objects;
drop policy if exists "photos: delete own"  on storage.objects;
drop policy if exists "photos: read shared" on storage.objects;
create policy "photos: read own"   on storage.objects for select to authenticated using (bucket_id = 'photos' and split_part(name, '/', 1) = (select public.me()));
create policy "photos: add own"    on storage.objects for insert to authenticated with check (bucket_id = 'photos' and split_part(name, '/', 1) = (select public.me()));
create policy "photos: delete own" on storage.objects for delete to authenticated using (bucket_id = 'photos' and split_part(name, '/', 1) = (select public.me()));
-- A partner sees a photo only while it sits on a goal that is shared with them, and only the goal owner's own photos
create policy "photos: read shared" on storage.objects for select to authenticated using (
  bucket_id = 'photos' and exists (
    select 1 from public.docs d where d.shared and d.owner = split_part(storage.objects.name, '/', 1)
      and d.owner <> (select public.me()) and d.data -> 'photos' ? storage.objects.name));

-- Live updates between phone and laptop
do $$ begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'docs') then
    alter publication supabase_realtime add table public.docs;
  end if;
end $$;
