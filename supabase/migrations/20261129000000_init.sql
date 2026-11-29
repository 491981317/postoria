-- =====================================================================
-- 电子名片：初始数据库结构
--   profiles     用户资料（1:1 关联 auth.users）
--   cards        名片（随机短 id，创建后不可改）
--   saved_cards  用户收藏的名片
--
-- 访问规则（RLS）：
--   * cards：只有本人能增删改查自己的名片（表级 select 仅限本人）。
--     公开名片“按 id 读取”只能通过 public.get_public_card(id) 函数，
--     因此匿名用户无法 select 整张表、无法列出所有公开名片。
--   * saved_cards：只有本人能读写；只能收藏公开名片或自己的名片。
-- =====================================================================

create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------------
-- 工具函数
-- ---------------------------------------------------------------------

-- 生成不可猜测的短 id：12 位 base62（约 71 bit 随机熵）。
-- 使用拒绝采样，避免取模带来的分布偏差。
create or replace function public.generate_short_id(len int default 12)
returns text
language plpgsql
volatile
set search_path = ''
as $$
declare
  alphabet constant text := '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  result text := '';
  b int;
begin
  while length(result) < len loop
    b := get_byte(extensions.gen_random_bytes(1), 0);
    if b < 248 then -- 248 = 62 * 4
      result := result || substr(alphabet, (b % 62) + 1, 1);
    end if;
  end loop;
  return result;
end;
$$;

-- 校验 fields：必须是数组，每项含 type/label/value/order 且类型正确。
create or replace function public.is_valid_card_fields(f jsonb)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select jsonb_typeof(f) = 'array'
     and jsonb_array_length(f) <= 50
     and not exists (
       select 1
       from jsonb_array_elements(f) as e(item)
       where jsonb_typeof(item) <> 'object'
          or not (item ? 'type' and item ? 'label' and item ? 'value' and item ? 'order')
          or jsonb_typeof(item -> 'type')  <> 'string'
          or jsonb_typeof(item -> 'label') <> 'string'
          or jsonb_typeof(item -> 'value') <> 'string'
          or jsonb_typeof(item -> 'order') <> 'number'
          or (item ->> 'type') not in
             ('phone', 'email', 'link', 'wechat', 'address', 'company', 'job_title', 'note')
     );
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------
create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  display_name text check (char_length(display_name) <= 80),
  created_at   timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles: 本人可读"
  on public.profiles for select
  to authenticated
  using (id = (select auth.uid()));

create policy "profiles: 本人可改"
  on public.profiles for update
  to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- 新用户注册时自动创建 profile
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, new.raw_user_meta_data ->> 'display_name');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------
-- cards
-- ---------------------------------------------------------------------
create table public.cards (
  id             text primary key default public.generate_short_id(),
  owner_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title          text not null default '' check (char_length(title) <= 120),
  fields         jsonb not null default '[]'::jsonb check (public.is_valid_card_fields(fields)),
  theme          jsonb not null default '{}'::jsonb check (jsonb_typeof(theme) = 'object'),
  schema_version int  not null default 1,
  is_public      boolean not null default false,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create index cards_owner_id_idx on public.cards (owner_id);

-- 插入时：id 一律由服务端生成（忽略客户端传入值，防止被设置成可猜的 id）。
-- 更新时：禁止修改 id、owner_id、created_at。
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
      raise exception 'cards.id 创建后不可修改';
    end if;
    if new.owner_id is distinct from old.owner_id then
      raise exception 'cards.owner_id 不可修改';
    end if;
    new.created_at := old.created_at;
    new.updated_at := now();
  end if;
  return new;
end;
$$;

create trigger cards_guard
  before insert or update on public.cards
  for each row execute function public.cards_guard();

alter table public.cards enable row level security;

create policy "cards: 本人可读"
  on public.cards for select
  to authenticated
  using (owner_id = (select auth.uid()));

create policy "cards: 本人可建"
  on public.cards for insert
  to authenticated
  with check (owner_id = (select auth.uid()));

create policy "cards: 本人可改"
  on public.cards for update
  to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

create policy "cards: 本人可删"
  on public.cards for delete
  to authenticated
  using (owner_id = (select auth.uid()));

-- 公开名片按 id 读取：唯一入口。只返回单条，无法用于枚举。
create or replace function public.get_public_card(card_id text)
returns table (
  id             text,
  title          text,
  fields         jsonb,
  theme          jsonb,
  schema_version int,
  updated_at     timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select c.id, c.title, c.fields, c.theme, c.schema_version, c.updated_at
  from public.cards c
  where c.id = card_id
    and c.is_public
  limit 1;
$$;

revoke all on function public.get_public_card(text) from public;
grant execute on function public.get_public_card(text) to anon, authenticated;

-- ---------------------------------------------------------------------
-- saved_cards
-- ---------------------------------------------------------------------
create table public.saved_cards (
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  card_id    text not null references public.cards (id) on delete cascade,
  note       text not null default '' check (char_length(note) <= 1000),
  tags       text[] not null default '{}' check (cardinality(tags) <= 20),
  created_at timestamptz not null default now(),
  primary key (user_id, card_id)
);

create index saved_cards_card_id_idx on public.saved_cards (card_id);

-- 判断当前用户能否收藏该名片（公开，或是自己的）。
-- security definer：因为普通用户对别人的 cards 没有 select 权限。
create or replace function public.can_save_card(target_card_id text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.cards c
    where c.id = target_card_id
      and (c.is_public or c.owner_id = (select auth.uid()))
  );
$$;

revoke all on function public.can_save_card(text) from public;
grant execute on function public.can_save_card(text) to authenticated;

alter table public.saved_cards enable row level security;

create policy "saved_cards: 本人可读"
  on public.saved_cards for select
  to authenticated
  using (user_id = (select auth.uid()));

create policy "saved_cards: 本人可收藏"
  on public.saved_cards for insert
  to authenticated
  with check (user_id = (select auth.uid()) and public.can_save_card(card_id));

create policy "saved_cards: 本人可改备注/标签"
  on public.saved_cards for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "saved_cards: 本人可删"
  on public.saved_cards for delete
  to authenticated
  using (user_id = (select auth.uid()));

-- 名片夹列表：返回本人收藏的名片内容（仅限仍公开的或自己的名片）。
create or replace function public.list_my_saved_cards()
returns table (
  card_id        text,
  note           text,
  tags           text[],
  saved_at       timestamptz,
  title          text,
  fields         jsonb,
  theme          jsonb,
  schema_version int,
  updated_at     timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select s.card_id, s.note, s.tags, s.created_at,
         c.title, c.fields, c.theme, c.schema_version, c.updated_at
  from public.saved_cards s
  join public.cards c on c.id = s.card_id
  where s.user_id = (select auth.uid())
    and (c.is_public or c.owner_id = (select auth.uid()))
  order by s.created_at desc;
$$;

revoke all on function public.list_my_saved_cards() from public;
grant execute on function public.list_my_saved_cards() to authenticated;

-- 注册触发器函数不需要被客户端直接调用。
-- 注意：generate_short_id / is_valid_card_fields 需保留执行权限，
-- 因为列默认值、check 约束和 cards_guard 触发器以插入者身份调用它们。
revoke all on function public.handle_new_user() from public, anon, authenticated;
