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
  schema_version: number;
  updated_at: string;
}

export const DEFAULT_THEME: CardTheme = { background: '#1F3A5F', foreground: '#FFFFFF', accent: '#F2B134' };

export function themeOf(card: Pick<PublicCard, 'theme'>): CardTheme {
  return { ...DEFAULT_THEME, ...card.theme };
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
