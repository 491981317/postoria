import type { CardField } from '@/types/card';

/** 返回字段对应的可打开链接（tel:/mailto:/https:），没有则返回 null。 */
export function fieldToUrl(field: CardField): string | null {
  const v = field.value.trim();
  if (!v) return null;
  switch (field.type) {
    case 'phone':
      return `tel:${v.replace(/[^\d+]/g, '')}`;
    case 'email':
      return `mailto:${v}`;
    case 'link':
      return /^https?:\/\//i.test(v) ? v : `https://${v}`;
    default:
      return null;
  }
}
