// 与 supabase/migrations 中 cards 表结构保持一致。
// apps/web/lib/types.ts 中有一份相同定义，修改时请同步。

export const FIELD_TYPES = [
  'phone',
  'email',
  'link',
  'wechat',
  'address',
  'company',
  'job_title',
  'note',
] as const;

export type FieldType = (typeof FIELD_TYPES)[number];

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

export interface Card {
  /** 服务端生成的随机短 id，创建后不可修改 */
  id: string;
  owner_id: string;
  title: string;
  fields: CardField[];
  theme: CardTheme;
  schema_version: number;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export const FIELD_TYPE_LABELS: Record<FieldType, string> = {
  phone: '电话',
  email: '邮箱',
  link: '链接',
  wechat: '微信',
  address: '地址',
  company: '公司',
  job_title: '职位',
  note: '备注',
};
