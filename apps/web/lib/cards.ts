import 'server-only';

import { cache } from 'react';

import { supabaseServer } from './supabase';
import type { PublicCard } from './types';

const CARD_ID = /^[0-9A-Za-z]{12}$/;

/**
 * Returns the card if it exists and is public; null otherwise.
 * cache(): the page and its metadata share one database call per request.
 */
export const getPublicCard = cache(async (id: string): Promise<PublicCard | null> => {
  if (!CARD_ID.test(id)) return null;
  const { data, error } = await supabaseServer().rpc('get_public_card', { card_id: id }).maybeSingle();
  if (error) throw new Error(error.message);
  return (data as PublicCard | null) ?? null;
});

export function sortedFields(card: Pick<PublicCard, 'fields'>) {
  return [...card.fields].sort((a, b) => a.order - b.order);
}
