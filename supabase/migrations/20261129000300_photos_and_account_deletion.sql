-- Card photos/logos (Supabase Storage) and in-app account deletion.

-- ---------------------------------------------------------------------
-- Card image columns: storage object paths inside the card-images bucket,
-- always "<owner uuid>/<file>". The apps build public URLs from them.
-- ---------------------------------------------------------------------
alter table public.cards
  add column photo_path text check (char_length(photo_path) <= 300),
  add column logo_path  text check (char_length(logo_path)  <= 300);

-- Images must live in the owner's own folder.
create or replace function public.cards_guard()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    new.id := public.generate_short_id();
    new.created_at := now();
    new.updated_at := now();
  elsif tg_op = 'UPDATE' then
    if new.id is distinct from old.id then
      raise exception 'cards.id cannot be changed';
    end if;
    if new.owner_id is distinct from old.owner_id then
      raise exception 'cards.owner_id cannot be changed';
    end if;
    new.created_at := old.created_at;
    new.updated_at := now();
  end if;
  if new.photo_path is not null and split_part(new.photo_path, '/', 1) <> new.owner_id::text then
    raise exception 'photo_path must be in the owner''s folder';
  end if;
  if new.logo_path is not null and split_part(new.logo_path, '/', 1) <> new.owner_id::text then
    raise exception 'logo_path must be in the owner''s folder';
  end if;
  return new;
end;
$$;

-- Return types change, so the functions are dropped and recreated.
drop function public.get_public_card(text);
create function public.get_public_card(card_id text)
returns table (
  id             text,
  title          text,
  fields         jsonb,
  theme          jsonb,
  photo_path     text,
  logo_path      text,
  schema_version int,
  updated_at     timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select c.id, c.title, c.fields, c.theme, c.photo_path, c.logo_path, c.schema_version, c.updated_at
  from public.cards c
  where c.id = card_id
    and c.is_public
  limit 1;
$$;
revoke all on function public.get_public_card(text) from public;
grant execute on function public.get_public_card(text) to anon, authenticated;

drop function public.list_my_saved_cards();
create function public.list_my_saved_cards()
returns table (
  card_id        text,
  note           text,
  tags           text[],
  saved_at       timestamptz,
  title          text,
  fields         jsonb,
  theme          jsonb,
  photo_path     text,
  logo_path      text,
  schema_version int,
  updated_at     timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select s.card_id, s.note, s.tags, s.created_at,
         c.title, c.fields, c.theme, c.photo_path, c.logo_path, c.schema_version, c.updated_at
  from public.saved_cards s
  join public.cards c on c.id = s.card_id
  where s.user_id = (select auth.uid())
    and (c.is_public or c.owner_id = (select auth.uid()))
  order by s.created_at desc;
$$;
revoke all on function public.list_my_saved_cards() from public;
grant execute on function public.list_my_saved_cards() to authenticated;

-- ---------------------------------------------------------------------
-- Storage bucket for card photos and logos.
-- Public read (images on public cards are shown on the web page), max 5 MB.
-- Paths are "<user uuid>/<random>.jpg", so URLs can't be guessed or listed.
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('card-images', 'card-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Users manage only files in their own folder. No policy lets anyone list
-- other folders; public URLs work without a select policy.
create policy "card-images: owner can list own folder"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'card-images' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "card-images: owner can upload to own folder"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'card-images' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "card-images: owner can update own files"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'card-images' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'card-images' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "card-images: owner can delete own files"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'card-images' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- ---------------------------------------------------------------------
-- Account deletion (required by App Store guideline 5.1.1(v)).
-- Deleting the auth user cascades to profiles, cards and saved_cards.
-- The app removes the user's storage files through the Storage API first,
-- because storage objects can't be deleted with SQL.
-- ---------------------------------------------------------------------
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'not signed in';
  end if;
  delete from auth.users where id = uid;
end;
$$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
