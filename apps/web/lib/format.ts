import type { CardField } from './types';

// apps/mobile/src/lib/format.ts has the same helpers; keep them in sync.

const digits = (v: string) => v.replace(/\D/g, '');

/** (555) 123-4567 for US numbers; anything else is shown as typed. */
export function formatPhone(value: string) {
  const d = digits(value);
  if (d.length === 10) return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
  if (d.length === 11 && d[0] === '1') return `+1 (${d.slice(1, 4)}) ${d.slice(4, 7)}-${d.slice(7)}`;
  return value.trim();
}

/** tel: link; 10-digit numbers are treated as US (+1). */
export function telHref(value: string) {
  const t = value.trim();
  const d = digits(t);
  if (t.startsWith('+')) return `tel:+${d}`;
  if (d.length === 10) return `tel:+1${d}`;
  return `tel:${d}`;
}

const handle = (v: string) => v.trim().replace(/^@/, '');

function withScheme(v: string) {
  return /^https?:\/\//i.test(v) ? v : `https://${v}`;
}

function socialUrl(type: 'linkedin' | 'instagram' | 'x', value: string) {
  const v = value.trim();
  if (/^https?:\/\//i.test(v) || /^(www\.)?(linkedin\.com|instagram\.com|x\.com|twitter\.com)\//i.test(v)) {
    return withScheme(v);
  }
  const h = encodeURIComponent(handle(v));
  if (type === 'linkedin') return `https://www.linkedin.com/in/${h}`;
  if (type === 'instagram') return `https://www.instagram.com/${h}`;
  return `https://x.com/${h}`;
}

/** Where tapping a field should go, or null if it isn't tappable. */
export function fieldHref(field: CardField): string | null {
  const v = field.value.trim();
  if (!v) return null;
  switch (field.type) {
    case 'phone':
      return telHref(v);
    case 'email':
      return `mailto:${v}`;
    case 'link':
      return withScheme(v);
    case 'linkedin':
    case 'instagram':
    case 'x':
      return socialUrl(field.type, v);
    case 'address':
      return `https://maps.apple.com/?q=${encodeURIComponent(v)}`;
    default:
      return null;
  }
}

/** How a field value is displayed. */
export function displayValue(field: CardField) {
  const v = field.value.trim();
  if (field.type === 'phone') return formatPhone(v);
  if ((field.type === 'instagram' || field.type === 'x') && !v.includes('/')) return `@${handle(v)}`;
  if (field.type === 'link' || field.type === 'linkedin') return v.replace(/^https?:\/\//i, '').replace(/\/$/, '');
  return v;
}

/** Accepts a full card link (…/c/<id>) or a bare 12-character id. */
export function parseCardId(input: string): string | null {
  const t = input.trim();
  const m = t.match(/\/c\/([0-9A-Za-z]{12})(?:[/?#]|$)/) ?? t.match(/^([0-9A-Za-z]{12})$/);
  return m ? m[1] : null;
}

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
