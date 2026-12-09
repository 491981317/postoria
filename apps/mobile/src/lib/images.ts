import * as Crypto from 'expo-crypto';

import { supabase } from '@/lib/supabase';

export const IMAGE_BUCKET = 'card-images';

/** Public URL for a card image path ("<user id>/<file>"). */
export function imageUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  return supabase.storage.from(IMAGE_BUCKET).getPublicUrl(path).data.publicUrl;
}

const EXT: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

/** Unguessable file name: the bucket is public, so the name is what keeps an image private. */
function randomName() {
  return Crypto.randomUUID();
}

/** Uploads a local image (file:// or blob: URI) to the user's folder and returns its storage path. */
export async function uploadImage(userId: string, uri: string, mimeType = 'image/jpeg'): Promise<string> {
  const ext = EXT[mimeType];
  if (!ext) throw new Error('Please choose a JPEG, PNG or WebP image.');
  const body = await (await fetch(uri)).arrayBuffer();
  if (body.byteLength > 5 * 1024 * 1024) throw new Error('Image is larger than 5 MB.');
  const path = `${userId}/${randomName()}.${ext}`;
  const { error } = await supabase.storage.from(IMAGE_BUCKET).upload(path, body, { contentType: mimeType });
  if (error) throw error;
  return path;
}

export async function removeImages(paths: (string | null | undefined)[]) {
  const list = paths.filter((p): p is string => !!p);
  if (list.length) await supabase.storage.from(IMAGE_BUCKET).remove(list);
}

/** Deletes every file in the user's folder (used before account deletion). */
export async function removeAllUserImages(userId: string) {
  for (;;) {
    const { data, error } = await supabase.storage.from(IMAGE_BUCKET).list(userId, { limit: 100 });
    if (error) throw error;
    if (!data?.length) return;
    const { error: e } = await supabase.storage.from(IMAGE_BUCKET).remove(data.map((f) => `${userId}/${f.name}`));
    if (e) throw e;
    if (data.length < 100) return;
  }
}
