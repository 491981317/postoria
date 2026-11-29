-- Explicit API privileges.
-- New Supabase projects can be created with "Grant API access to new tables
-- automatically" turned off, so nothing is reachable through the Data API until
-- granted. RLS policies (in the init migration) still decide which ROWS each user
-- can touch; these grants decide which OPERATIONS each role may attempt at all.

grant usage on schema public to anon, authenticated;

-- anon (not signed in): no table access. Public cards are read only through
-- get_public_card(), which is granted to anon in the init migration.

grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.cards to authenticated;
grant select, insert, update, delete on public.saved_cards to authenticated;

-- Called with the inserting user's privileges by column defaults, the check
-- constraint and the cards_guard trigger.
grant execute on function public.generate_short_id(int) to authenticated;
grant execute on function public.is_valid_card_fields(jsonb) to authenticated;

-- RPCs used by the apps (repeated here so this file is self-contained).
grant execute on function public.get_public_card(text) to anon, authenticated;
grant execute on function public.list_my_saved_cards() to authenticated;
grant execute on function public.can_save_card(text) to authenticated;

-- Supabase's default privileges also hand out TRUNCATE / TRIGGER / REFERENCES.
-- The apps never need them, and TRUNCATE bypasses RLS, so take them back.
revoke truncate, trigger, references on public.profiles, public.cards, public.saved_cards from anon, authenticated;
