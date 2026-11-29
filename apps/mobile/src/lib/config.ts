// EXPO_PUBLIC_* 变量会在构建时内联到 App 中，只能放可公开的值（如 anon key），不要放 service role key。
export const WEB_BASE_URL = process.env.EXPO_PUBLIC_WEB_BASE_URL ?? 'http://localhost:3000';

export function publicCardUrl(id: string) {
  return `${WEB_BASE_URL.replace(/\/$/, '')}/c/${id}`;
}
