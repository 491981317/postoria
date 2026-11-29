// EXPO_PUBLIC_* values are inlined into the app at build time.
export const WEB_BASE_URL = (process.env.EXPO_PUBLIC_WEB_BASE_URL ?? 'http://localhost:3000').replace(/\/$/, '');

export function publicCardUrl(id: string) {
  return `${WEB_BASE_URL}/c/${id}`;
}

export function vCardUrl(id: string) {
  return `${WEB_BASE_URL}/c/${id}/vcard`;
}
