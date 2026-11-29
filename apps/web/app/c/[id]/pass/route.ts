import { getPublicCard } from '@/lib/cards';
import { siteOrigin } from '@/lib/origin';
import { displayName } from '@/lib/types';
import { buildWalletPass } from '@/lib/wallet-pass';

// Apple Wallet pass for a public card. Safari on iPhone opens .pkpass files in the
// "Add to Apple Wallet" sheet.
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const card = await getPublicCard(id);
  if (!card) return new Response('Not found', { status: 404 });

  const cardUrl = new URL(`/c/${card.id}`, siteOrigin(request)).toString();
  const pass = await buildWalletPass(card, cardUrl);
  if (!pass) {
    return new Response('Apple Wallet passes aren’t available yet.', {
      status: 501,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }

  const filename = `${displayName(card)}.pkpass`.replace(/[^\x20-\x7E]/g, '').replace(/["\\]/g, '') || 'card.pkpass';
  return new Response(new Uint8Array(pass), {
    headers: {
      'Content-Type': 'application/vnd.apple.pkpass',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Cache-Control': 'no-store',
    },
  });
}
