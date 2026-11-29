import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

import { MOCK_CARDS } from '@/data/mockCards';
import type { Card } from '@/types/card';

interface CardsContextValue {
  cards: Card[];
  getCard: (id: string) => Card | undefined;
  updateCard: (id: string, patch: Partial<Omit<Card, 'id' | 'owner_id' | 'created_at'>>) => void;
}

const CardsContext = createContext<CardsContextValue | null>(null);

/** 内存中的假数据仓库；之后替换为 Supabase 查询即可，页面无需改动。 */
export function CardsProvider({ children }: { children: ReactNode }) {
  const [cards, setCards] = useState<Card[]>(MOCK_CARDS);

  const getCard = useCallback((id: string) => cards.find((c) => c.id === id), [cards]);

  const updateCard = useCallback<CardsContextValue['updateCard']>((id, patch) => {
    setCards((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...patch, updated_at: new Date().toISOString() } : c)),
    );
  }, []);

  const value = useMemo(() => ({ cards, getCard, updateCard }), [cards, getCard, updateCard]);
  return <CardsContext.Provider value={value}>{children}</CardsContext.Provider>;
}

export function useCards() {
  const ctx = useContext(CardsContext);
  if (!ctx) throw new Error('useCards 必须在 CardsProvider 内使用');
  return ctx;
}
