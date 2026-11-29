import { fieldHref, formatPhone } from './format';
import { sortedFields } from './cards';
import type { PublicCard } from './types';

/** vCard 3.0 text escaping: backslash, comma, semicolon, newline. */
function esc(value: string) {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

/** Fold lines at 75 octets (UTF-8) without splitting characters (RFC 6350 §3.2). */
function fold(line: string) {
  const encoder = new TextEncoder();
  const out: string[] = [];
  let current = '';
  let bytes = 0;
  for (const ch of line) {
    const size = encoder.encode(ch).length;
    const limit = out.length === 0 ? 75 : 74; // continuation lines start with a space
    if (bytes + size > limit) {
      out.push(current);
      current = '';
      bytes = 0;
    }
    current += ch;
    bytes += size;
  }
  out.push(current);
  return out.join('\r\n ');
}

/** "Alex Morgan" → N:Morgan;Alex;;; (US order: given name first). */
function structuredName(full: string) {
  const parts = full.trim().split(/\s+/);
  if (parts.length < 2) return `N:;${esc(full)};;;`;
  const family = parts.pop()!;
  return `N:${esc(family)};${esc(parts.join(' '))};;;`;
}

/** Card titles look like "Alex Morgan – Work"; the contact name is the part before the dash. */
export function contactName(card: PublicCard) {
  return card.title.split(/\s+[–—\-·|]\s+/)[0].trim() || card.title;
}

const SOCIAL_TYPE = { linkedin: 'linkedin', instagram: 'instagram', x: 'twitter' } as const;

/** Embedded photo; iOS Contacts does not download photo URLs. */
export interface VCardPhoto {
  base64: string;
  type: 'JPEG' | 'PNG';
}

export function buildVCard(card: PublicCard, cardUrl: string, photo?: VCardPhoto | null) {
  const fields = sortedFields(card).filter((f) => f.value.trim());
  const name = contactName(card);
  const notes: string[] = [];

  const lines = ['BEGIN:VCARD', 'VERSION:3.0', `FN:${esc(name)}`, structuredName(name)];

  const company = fields.find((f) => f.type === 'company');
  if (company) lines.push(`ORG:${esc(company.value)}`);
  const jobTitle = fields.find((f) => f.type === 'job_title');
  if (jobTitle) lines.push(`TITLE:${esc(jobTitle.value)}`);

  for (const f of fields) {
    switch (f.type) {
      case 'phone':
        lines.push(`TEL;TYPE=CELL:${esc(formatPhone(f.value))}`);
        break;
      case 'email':
        lines.push(`EMAIL;TYPE=INTERNET:${esc(f.value)}`);
        break;
      case 'link':
        lines.push(`URL:${esc(fieldHref(f)!)}`);
        break;
      case 'linkedin':
      case 'instagram':
      case 'x':
        // iOS Contacts shows these under "Social Profiles".
        lines.push(`X-SOCIALPROFILE;TYPE=${SOCIAL_TYPE[f.type]}:${esc(fieldHref(f)!)}`);
        break;
      case 'address':
        // Single-line address goes in the street component; Contacts displays it as typed.
        lines.push(`ADR;TYPE=WORK:;;${esc(f.value)};;;;`);
        break;
      case 'wechat':
        notes.push(`${f.label || 'WeChat'}: ${f.value}`);
        break;
      case 'note':
        notes.push(f.label && f.label !== 'Note' ? `${f.label}: ${f.value}` : f.value);
        break;
      default:
        break;
    }
  }

  lines.push(`URL:${esc(cardUrl)}`);
  if (photo) lines.push(`PHOTO;ENCODING=b;TYPE=${photo.type}:${photo.base64}`);
  if (notes.length) lines.push(`NOTE:${esc(notes.join('\n'))}`);
  lines.push('END:VCARD');

  return lines.map(fold).join('\r\n') + '\r\n';
}
