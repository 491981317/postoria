import type { PublicCard } from './types';

// 假数据。接入 Supabase 后，把 getPublicCard 换成：
//   supabase.rpc('get_public_card', { card_id: id }).maybeSingle()
// （私密名片在数据库函数里就会被过滤掉，这里用 MOCK 模拟相同行为）

const updated_at = '2026-11-29T00:00:00.000Z';

const MOCK_PUBLIC_CARDS: PublicCard[] = [
  {
    id: 'k7Qm2xPa9TzR',
    title: '张三 · 产品经理',
    fields: [
      { type: 'company', label: '公司', value: '示例科技有限公司', order: 0 },
      { type: 'job_title', label: '职位', value: '产品经理', order: 1 },
      { type: 'phone', label: '手机', value: '+86 138 0000 0000', order: 2 },
      { type: 'email', label: '工作邮箱', value: 'zhangsan@example.com', order: 3 },
      { type: 'wechat', label: '微信', value: 'zhangsan_demo', order: 4 },
      { type: 'link', label: '个人主页', value: 'https://example.com', order: 5 },
    ],
    theme: { background: '#1F3A5F', foreground: '#FFFFFF', accent: '#F2B134' },
    schema_version: 1,
    updated_at,
  },
  {
    id: 'Hs6pR4tKm2Ew',
    title: '李四 · 设计师',
    fields: [
      { type: 'company', label: '公司', value: '另一家设计工作室', order: 0 },
      { type: 'phone', label: '电话', value: '+86 137 0000 0000', order: 1 },
      { type: 'link', label: '作品集', value: 'https://example.org', order: 2 },
    ],
    theme: { background: '#7A2E4F', foreground: '#FFFFFF', accent: '#FFD1E3' },
    schema_version: 1,
    updated_at,
  },
];

export async function getPublicCard(id: string): Promise<PublicCard | null> {
  return MOCK_PUBLIC_CARDS.find((c) => c.id === id) ?? null;
}

export function sortedFields(card: PublicCard) {
  return [...card.fields].sort((a, b) => a.order - b.order);
}
