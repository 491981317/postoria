import { getPublicCard } from '@/lib/cards';
import { buildVCard } from '@/lib/vcard';

/**
 * 名片链接的域名：优先用 NEXT_PUBLIC_SITE_URL（线上应设置）；
 * 未设置时用请求的 Host 头（request.url 在监听 0.0.0.0 时会变成 http://0.0.0.0:3000）。
 */
function siteOrigin(request: Request) {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  if (configured) return configured;
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  const proto = request.headers.get('x-forwarded-proto') ?? new URL(request.url).protocol.replace(':', '');
  return host ? `${proto}://${host}` : request.url;
}

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const card = await getPublicCard(id);
  if (!card) {
    return new Response('Not found', { status: 404 });
  }

  const cardUrl = new URL(`/c/${card.id}`, siteOrigin(request)).toString();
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
