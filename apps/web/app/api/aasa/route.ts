import { APPLE_APP } from '@/lib/site';

// Served at /.well-known/apple-app-site-association (see the rewrite in next.config.ts).
// Lets iOS open https://<domain>/c/<id> links directly in the app when it is installed.
export function GET() {
  if (!APPLE_APP.teamId) {
    return new Response('Not configured', { status: 404 });
  }
  const appID = `${APPLE_APP.teamId}.${APPLE_APP.bundleId}`;
  return Response.json(
    {
      applinks: {
        details: [{ appIDs: [appID], components: [{ '/': '/c/*', comment: 'Postoria share links' }] }],
      },
      webcredentials: { apps: [appID] },
    },
    { headers: { 'Cache-Control': 'public, max-age=3600' } },
  );
}
