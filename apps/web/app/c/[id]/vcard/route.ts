import { getPublicCard } from '@/lib/cards';
import { fetchCardImage } from '@/lib/fetch-image';
import { siteOrigin } from '@/lib/origin';
import { displayName } from '@/lib/types';
import { buildVCard, type VCardPhoto } from '@/lib/vcard';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const card = await getPublicCard(id);
  if (!card) {
    return new Response('Not found', { status: 404 });
  }

  const cardUrl = new URL(`/c/${card.id}`, siteOrigin(request)).toString();

  // Embed the photo (JPEG/PNG only; iOS Contacts ignores other formats).
  const image = await fetchCardImage(card.photo_path, 700_000);
  let photo: VCardPhoto | null = null;
  if (image?.contentType.includes('jpeg')) photo = { base64: image.buffer.toString('base64'), type: 'JPEG' };
  else if (image?.contentType.includes('png')) photo = { base64: image.buffer.toString('base64'), type: 'PNG' };

  const body = buildVCard(card, cardUrl, photo);
  const filename = `${displayName(card)}.vcf`;
  const asciiName = filename.replace(/[^\x20-\x7E]/g, '').replace(/["\\]/g, '') || 'contact.vcf';

  return new Response(body, {
    headers: {
      'Content-Type': 'text/vcard; charset=utf-8',
      'Content-Disposition': `attachment; filename="${asciiName}"; filename*=UTF-8''${encodeURIComponent(filename)}`,
      'Cache-Control': 'no-store',
    },
  });
}
