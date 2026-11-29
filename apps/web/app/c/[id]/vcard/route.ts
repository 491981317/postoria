import { getPublicCard } from '@/lib/cards';
import { buildVCard, contactName } from '@/lib/vcard';

/**
 * Domain written into the vCard's card link: NEXT_PUBLIC_SITE_URL in production,
 * otherwise the request's Host header (request.url is http://0.0.0.0:3000 when
 * the dev server listens on all interfaces).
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
  const filename = `${contactName(card)}.vcf`;
  const asciiName = filename.replace(/[^\x20-\x7E]/g, '').replace(/["\\]/g, '') || 'contact.vcf';

  return new Response(body, {
    headers: {
      'Content-Type': 'text/vcard; charset=utf-8',
      'Content-Disposition': `attachment; filename="${asciiName}"; filename*=UTF-8''${encodeURIComponent(filename)}`,
      'Cache-Control': 'no-store',
    },
  });
}
