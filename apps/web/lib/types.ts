// Mirrors the cards table in supabase/migrations.
// apps/mobile/src/types/card.ts has the same definitions; keep them in sync.

export type FieldType =
  | 'phone'
  | 'email'
  | 'link'
  | 'linkedin'
  | 'instagram'
  | 'x'
  | 'company'
  | 'job_title'
  | 'address'
  | 'note'
  | 'wechat';

export interface CardField {
  type: FieldType;
  label: string;
  value: string;
  order: number;
}

export interface CardTheme {
  background: string;
  foreground: string;
  accent: string;
}

/** Row returned by the get_public_card(id) database function. */
export interface PublicCard {
  id: string;
  title: string;
  fields: CardField[];
  theme: Partial<CardTheme>;
  /** Storage paths in the card-images bucket. */
  photo_path: string | null;
  logo_path: string | null;
  schema_version: number;
  updated_at: string;
}

export const DEFAULT_THEME: CardTheme = { background: '#1F3A5F', foreground: '#FFFFFF', accent: '#F2B134' };

const HEX_COLOR = /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/;
const color = (value: unknown, fallback: string) =>
  typeof value === 'string' && HEX_COLOR.test(value) ? value : fallback;

/** Card colors with defaults; anything that isn't a hex color is ignored. */
export function themeOf(card: Pick<PublicCard, 'theme'>): CardTheme {
  const t = card.theme ?? {};
  return {
    background: color(t.background, DEFAULT_THEME.background),
    foreground: color(t.foreground, DEFAULT_THEME.foreground),
    accent: color(t.accent, DEFAULT_THEME.accent),
  };
}

/** "Alex Morgan – Work" → "Alex Morgan" */
export function displayName(card: Pick<PublicCard, 'title'>) {
  return card.title.split(/\s+[–—\-·|]\s+/)[0].trim() || card.title;
}

export function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase() || '?';
}

export const FIELD_TYPE_LABELS: Record<FieldType, string> = {
  phone: 'Phone',
  email: 'Email',
  link: 'Website',
  linkedin: 'LinkedIn',
  instagram: 'Instagram',
  x: 'X',
  company: 'Company',
  job_title: 'Job Title',
  address: 'Address',
  note: 'Note',
  wechat: 'WeChat',
};
