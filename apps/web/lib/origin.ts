/**
 * Public origin of this site: NEXT_PUBLIC_SITE_URL in production, otherwise the
 * request's Host header (request.url is http://0.0.0.0:3000 when the dev server
 * listens on all interfaces).
 */
export function siteOrigin(request: Request) {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  if (configured) return configured.replace(/\/$/, '');
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  const proto = request.headers.get('x-forwarded-proto') ?? new URL(request.url).protocol.replace(':', '');
  return host ? `${proto}://${host}` : new URL(request.url).origin;
}
