import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { useAuth } from '@/data/AuthContext';
import { supabase } from '@/lib/supabase';
import type { Card, CardInput, PublicCard, SavedCard } from '@/types/card';

type SaveResult = 'saved' | 'already_saved' | 'own_card';

interface CardsContextValue {
  myCards: Card[];
  saved: SavedCard[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  getMyCard: (id: string) => Card | undefined;
  getSaved: (id: string) => SavedCard | undefined;
  createCard: (input: CardInput) => Promise<Card>;
  updateCard: (id: string, input: CardInput) => Promise<Card>;
  deleteCard: (id: string) => Promise<void>;
  lookupPublicCard: (id: string) => Promise<PublicCard | null>;
  saveCard: (id: string) => Promise<SaveResult>;
  updateSavedNote: (id: string, note: string) => Promise<void>;
  removeSaved: (id: string) => Promise<void>;
}

const CardsContext = createContext<CardsContextValue | null>(null);

interface SavedRow {
  card_id: string;
  note: string;
  tags: string[];
  saved_at: string;
  title: string;
  fields: PublicCard['fields'];
  theme: PublicCard['theme'];
  schema_version: number;
  updated_at: string;
}

const toSaved = (r: SavedRow): SavedCard => ({
  note: r.note,
  tags: r.tags,
  saved_at: r.saved_at,
  card: {
    id: r.card_id,
    title: r.title,
    fields: r.fields,
    theme: r.theme,
    schema_version: r.schema_version,
    updated_at: r.updated_at,
  },
});

export function CardsProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const userId = session?.user.id;
  const [myCards, setMyCards] = useState<Card[]>([]);
  const [saved, setSaved] = useState<SavedCard[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!userId) {
      setMyCards([]);
      setSaved([]);
      return;
    }
    setLoading(true);
    setError(null);
    const [mine, savedRes] = await Promise.all([
      supabase.from('cards').select('*').order('created_at', { ascending: true }),
      supabase.rpc('list_my_saved_cards'),
    ]);
    setLoading(false);
    if (mine.error || savedRes.error) {
      setError((mine.error ?? savedRes.error)!.message);
      return;
    }
    setMyCards(mine.data as Card[]);
    // Your own cards are already under "My Cards".
    setSaved((savedRes.data as SavedRow[]).map(toSaved).filter((s) => !(mine.data as Card[]).some((c) => c.id === s.card.id)));
  }, [userId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const value = useMemo<CardsContextValue>(
    () => ({
      myCards,
      saved,
      loading,
      error,
      refresh,
      getMyCard: (id) => myCards.find((c) => c.id === id),
      getSaved: (id) => saved.find((s) => s.card.id === id),

      createCard: async (input) => {
        // id, owner_id and timestamps are set by the database.
        const { data, error: e } = await supabase.from('cards').insert(input).select().single();
        if (e) throw e;
        const card = data as Card;
        setMyCards((prev) => [...prev, card]);
        return card;
      },

      updateCard: async (id, input) => {
        const { data, error: e } = await supabase.from('cards').update(input).eq('id', id).select().single();
        if (e) throw e;
        const card = data as Card;
        setMyCards((prev) => prev.map((c) => (c.id === id ? card : c)));
        return card;
      },

      deleteCard: async (id) => {
        const { error: e } = await supabase.from('cards').delete().eq('id', id);
        if (e) throw e;
        setMyCards((prev) => prev.filter((c) => c.id !== id));
      },

      lookupPublicCard: async (id) => {
        const { data, error: e } = await supabase.rpc('get_public_card', { card_id: id }).maybeSingle();
        if (e) throw e;
        return (data as PublicCard | null) ?? null;
      },

      saveCard: async (id) => {
        if (myCards.some((c) => c.id === id)) return 'own_card';
        if (saved.some((s) => s.card.id === id)) return 'already_saved';
        const { error: e } = await supabase.from('saved_cards').insert({ card_id: id });
        if (e) throw e;
        await refresh();
        return 'saved';
      },

      updateSavedNote: async (id, note) => {
        const { error: e } = await supabase.from('saved_cards').update({ note }).eq('card_id', id).eq('user_id', userId!);
        if (e) throw e;
        setSaved((prev) => prev.map((s) => (s.card.id === id ? { ...s, note } : s)));
      },

      removeSaved: async (id) => {
        const { error: e } = await supabase.from('saved_cards').delete().eq('card_id', id).eq('user_id', userId!);
        if (e) throw e;
        setSaved((prev) => prev.filter((s) => s.card.id !== id));
      },
    }),
    [myCards, saved, loading, error, refresh, userId],
  );

  return <CardsContext.Provider value={value}>{children}</CardsContext.Provider>;
}

export function useCards() {
  const ctx = useContext(CardsContext);
  if (!ctx) throw new Error('useCards must be used inside CardsProvider');
  return ctx;
}
