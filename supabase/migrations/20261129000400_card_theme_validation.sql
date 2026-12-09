-- Card theme validation.
-- cards.theme used to accept any JSON object, so a client calling the API directly
-- could store arbitrary strings (e.g. "url(https://…)") that the web page renders
-- into inline styles. Only #RGB / #RRGGBB colors for the three known keys are allowed now.

create or replace function public.is_valid_card_theme(t jsonb)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select jsonb_typeof(t) = 'object'
     and not exists (
       select 1
       from jsonb_each(t) as e(key, value)
       where e.key not in ('background', 'foreground', 'accent')
          or jsonb_typeof(e.value) <> 'string'
          or (e.value #>> '{}') !~ '^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$'
     );
$$;

grant execute on function public.is_valid_card_theme(jsonb) to authenticated;

-- NOT VALID: existing rows aren't re-checked (so this migration can't fail on old
-- data), but every new insert and update is.
alter table public.cards
  drop constraint if exists cards_theme_check,
  add constraint cards_theme_valid check (public.is_valid_card_theme(theme)) not valid;
