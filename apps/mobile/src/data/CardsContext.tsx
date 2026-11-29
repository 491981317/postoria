import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { useAuth } from '@/data/AuthContext';
import { removeImages } from '@/lib/images';
import { supabase } from '@/lib/supabase';
import type { Card, CardInput, PublicCard, SavedCard } from '@/types/card';

type SaveResult = 'saved' | 'already_saved' | 'own_card';

interface CardsContextValue {
  myCards: Card[];
  saved: SavedCard[];
  loading: boolean;
  /** Last refresh failed; data shown comes from the offline cache. */
  offline: boolean;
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
  photo_path: string | null;
  logo_path: string | null;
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
    photo_path: r.photo_path,
    logo_path: r.logo_path,
    schema_version: r.schema_version,
    updated_at: r.updated_at,
  },
});

// Offline cache: the last successful copy of the user's cards, so their own QR code
// still shows at events with no signal.
const cacheKey = (userId: string) => `ecard.cache.v1.${userId}`;
interface CacheShape {
  myCards: Card[];
  saved: SavedCard[];
}

export function CardsProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const userId = session?.user.id;
  const [myCards, setMyCards] = useState<Card[]>([]);
  const [saved, setSaved] = useState<SavedCard[]>([]);
  const [loading, setLoading] = useState(false);
  const [offline, setOffline] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hydrated = useRef(false);
  /** Server data has arrived; the cache must not overwrite it. */
  const fresh = useRef(false);

  // Load the cache first so the wallet appears instantly (and offline).
  useEffect(() => {
    hydrated.current = false;
    fresh.current = false;
    setMyCards([]);
    setSaved([]);
    if (!userId) return;
    AsyncStorage.getItem(cacheKey(userId))
      .then((raw) => {
        if (!raw || fresh.current) return;
        const c = JSON.parse(raw) as CacheShape;
        setMyCards(c.myCards);
        setSaved(c.saved);
      })
      .catch(() => {})
      .finally(() => {
        hydrated.current = true;
      });
  }, [userId]);

  // Keep the cache in sync with what's on screen.
  useEffect(() => {
    if (!userId || !hydrated.current) return;
    AsyncStorage.setItem(cacheKey(userId), JSON.stringify({ myCards, saved } satisfies CacheShape)).catch(() => {});
  }, [userId, myCards, saved]);

  const refresh = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    setError(null);
    try {
      const [mine, savedRes] = await Promise.all([
        supabase.from('cards').select('*').order('created_at', { ascending: true }),
        supabase.rpc('list_my_saved_cards'),
      ]);
      const e = mine.error ?? savedRes.error;
      if (e) throw e;
      const cards = mine.data as Card[];
      fresh.current = true;
      hydrated.current = true;
      setMyCards(cards);
      // Your own cards are already under "My Cards".
      setSaved((savedRes.data as SavedRow[]).map(toSaved).filter((s) => !cards.some((c) => c.id === s.card.id)));
      setOffline(false);
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      // fetch failures mean no connection: keep showing the cache.
      if (/network|fetch|offline|timed out/i.test(message)) setOffline(true);
      else setError(message);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const value = useMemo<CardsContextValue>(
    () => ({
      myCards,
      saved,
      loading,
      offline,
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
        const before = myCards.find((c) => c.id === id);
        const { data, error: e } = await supabase.from('cards').update(input).eq('id', id).select().single();
        if (e) throw e;
        const card = data as Card;
        setMyCards((prev) => prev.map((c) => (c.id === id ? card : c)));
        // Clean up images that were replaced or removed (best effort).
        removeImages([
          before?.photo_path !== card.photo_path ? before?.photo_path : null,
          before?.logo_path !== card.logo_path ? before?.logo_path : null,
        ]).catch(() => {});
        return card;
      },

      deleteCard: async (id) => {
        const before = myCards.find((c) => c.id === id);
        const { error: e } = await supabase.from('cards').delete().eq('id', id);
        if (e) throw e;
        setMyCards((prev) => prev.filter((c) => c.id !== id));
        removeImages([before?.photo_path, before?.logo_path]).catch(() => {});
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
    [myCards, saved, loading, offline, error, refresh, userId],
  );

  return <CardsContext.Provider value={value}>{children}</CardsContext.Provider>;
}

export function useCards() {
  const ctx = useContext(CardsContext);
  if (!ctx) throw new Error('useCards must be used inside CardsProvider');
  return ctx;
}
