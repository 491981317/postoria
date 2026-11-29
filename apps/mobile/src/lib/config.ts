// EXPO_PUBLIC_* values are inlined into the app at build time.
export const WEB_BASE_URL = (process.env.EXPO_PUBLIC_WEB_BASE_URL ?? 'http://localhost:3000').replace(/\/$/, '');

export const publicCardUrl = (id: string) => `${WEB_BASE_URL}/c/${id}`;
export const vCardUrl = (id: string) => `${WEB_BASE_URL}/c/${id}/vcard`;
/** Apple Wallet pass (.pkpass); Safari on iPhone shows the "Add to Wallet" sheet. */
export const walletPassUrl = (id: string) => `${WEB_BASE_URL}/c/${id}/pass`;
export const PRIVACY_URL = `${WEB_BASE_URL}/privacy`;
export const TERMS_URL = `${WEB_BASE_URL}/terms`;
