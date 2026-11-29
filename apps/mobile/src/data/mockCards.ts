import type { Card } from '@/types/card';

// 本地假数据，接入 Supabase 后删除。
const now = '2026-11-29T00:00:00.000Z';

export const MOCK_CARDS: Card[] = [
  {
    id: 'k7Qm2xPa9TzR',
    owner_id: 'mock-user',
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
    is_public: true,
    created_at: now,
    updated_at: now,
  },
  {
    id: 'Vb3nW8cLq5Ys',
    owner_id: 'mock-user',
    title: '张三 · 个人',
    fields: [
      { type: 'phone', label: '私人电话', value: '+86 139 0000 0000', order: 0 },
      { type: 'email', label: '邮箱', value: 'me@example.com', order: 1 },
      { type: 'note', label: '备注', value: '周末可联系', order: 2 },
    ],
    theme: { background: '#2E7D5B', foreground: '#FFFFFF', accent: '#C8F7DC' },
    schema_version: 1,
    is_public: false,
    created_at: now,
    updated_at: now,
  },
  {
    id: 'Hs6pR4tKm2Ew',
    owner_id: 'other-user',
    title: '李四 · 设计师',
    fields: [
      { type: 'company', label: '公司', value: '另一家设计工作室', order: 0 },
      { type: 'phone', label: '电话', value: '+86 137 0000 0000', order: 1 },
      { type: 'link', label: '作品集', value: 'https://example.org', order: 2 },
    ],
    theme: { background: '#7A2E4F', foreground: '#FFFFFF', accent: '#FFD1E3' },
    schema_version: 1,
    is_public: true,
    created_at: now,
    updated_at: now,
  },
];
