-- US-first field types: add linkedin, instagram, x.
-- The check constraint on cards.fields calls this function, so replacing it
-- updates validation for new writes. Existing rows are unaffected (types only grow).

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
          or char_length(item ->> 'label') > 60
          or char_length(item ->> 'value') > 500
          or (item ->> 'type') not in (
               'phone', 'email', 'link', 'linkedin', 'instagram', 'x',
               'address', 'company', 'job_title', 'note', 'wechat'
             )
     );
$$;
