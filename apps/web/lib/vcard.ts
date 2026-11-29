import { sortedFields } from './cards';
import type { PublicCard } from './types';

/** vCard 3.0 文本转义：反斜杠、逗号、分号、换行 */
function esc(value: string) {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

/** 按 RFC 6350 折行：每行不超过 75 字节（UTF-8），续行以空格开头，不拆开多字节字符 */
function fold(line: string) {
  const encoder = new TextEncoder();
  const out: string[] = [];
  let current = '';
  let bytes = 0;
  for (const ch of line) {
    const size = encoder.encode(ch).length;
    const limit = out.length === 0 ? 75 : 74; // 续行开头的空格占 1 字节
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

function normalizeUrl(v: string) {
  return /^https?:\/\//i.test(v) ? v : `https://${v}`;
}

export function buildVCard(card: PublicCard, cardUrl: string) {
  const fields = sortedFields(card).filter((f) => f.value.trim());
  const name = card.title.split('·')[0].trim() || card.title;
  const notes: string[] = [];

  const lines = ['BEGIN:VCARD', 'VERSION:3.0', `FN:${esc(name)}`, `N:;${esc(name)};;;`];

  const company = fields.find((f) => f.type === 'company');
  if (company) lines.push(`ORG:${esc(company.value)}`);
  const jobTitle = fields.find((f) => f.type === 'job_title');
  if (jobTitle) lines.push(`TITLE:${esc(jobTitle.value)}`);

  for (const f of fields) {
    switch (f.type) {
      case 'phone':
        lines.push(`TEL;TYPE=CELL:${esc(f.value)}`);
        break;
      case 'email':
        lines.push(`EMAIL;TYPE=INTERNET:${esc(f.value)}`);
        break;
      case 'link':
        lines.push(`URL:${esc(normalizeUrl(f.value))}`);
        break;
      case 'address':
        lines.push(`ADR;TYPE=WORK:;;${esc(f.value)};;;;`);
        break;
      case 'wechat':
        // iOS 通讯录没有微信字段，放到备注里
        notes.push(`${f.label || '微信'}: ${f.value}`);
        break;
      case 'note':
        notes.push(f.label ? `${f.label}: ${f.value}` : f.value);
        break;
      default:
        break;
    }
  }

  lines.push(`URL:${esc(cardUrl)}`);
  if (notes.length) lines.push(`NOTE:${esc(notes.join('\n'))}`);
  lines.push('END:VCARD');

  return lines.map(fold).join('\r\n') + '\r\n';
}
