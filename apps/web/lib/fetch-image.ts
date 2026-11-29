import 'server-only';

import { imageUrl } from './images';

/** Downloads a card image from Supabase Storage. Returns null if missing, too big, or unreachable. */
export async function fetchCardImage(
  path: string | null | undefined,
  maxBytes = 1_000_000,
): Promise<{ buffer: Buffer; contentType: string } | null> {
  const url = imageUrl(path);
  if (!url) return null;
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const contentType = res.headers.get('content-type') ?? '';
    const buffer = Buffer.from(await res.arrayBuffer());
    if (buffer.byteLength > maxBytes) return null;
    return { buffer, contentType };
  } catch {
    return null;
  }
}
