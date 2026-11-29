// 与 supabase/migrations 中 cards 表结构保持一致。
// apps/mobile/src/types/card.ts 中有一份相同定义，修改时请同步。

export type FieldType =
  | 'phone'
  | 'email'
  | 'link'
  | 'wechat'
  | 'address'
  | 'company'
  | 'job_title'
  | 'note';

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

/** get_public_card(id) 返回的公开字段（不含 owner_id / is_public） */
export interface PublicCard {
  id: string;
  title: string;
  fields: CardField[];
  theme: CardTheme;
  schema_version: number;
  updated_at: string;
}
