import { getPublicCard } from '@/lib/cards';
import { buildVCard } from '@/lib/vcard';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const card = await getPublicCard(id);
  if (!card) {
    return new Response('Not found', { status: 404 });
  }

  const cardUrl = new URL(`/c/${card.id}`, request.url).toString();
  const body = buildVCard(card, cardUrl);
  const filename = `${card.title.split('·')[0].trim() || 'contact'}.vcf`;

  return new Response(body, {
    headers: {
      'Content-Type': 'text/vcard; charset=utf-8',
      // ASCII 回退名 + UTF-8 文件名（中文名在 iOS Safari 下正常显示）
      'Content-Disposition': `attachment; filename="contact.vcf"; filename*=UTF-8''${encodeURIComponent(filename)}`,
      'Cache-Control': 'no-store',
    },
  });
}
