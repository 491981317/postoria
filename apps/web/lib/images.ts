/** Public URL for an image in the card-images Supabase Storage bucket. */
export function imageUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  const base = process.env.SUPABASE_URL;
  if (!base) return null;
  return `${base.replace(/\/$/, '')}/storage/v1/object/public/card-images/${path.split('/').map(encodeURIComponent).join('/')}`;
}
