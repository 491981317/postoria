import 'server-only';

import { createClient } from '@supabase/supabase-js';

// Server-side only. The web app never signs anyone in: it reads public cards
// through the get_public_card() database function using the publishable key.
export function supabaseServer() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error('Missing SUPABASE_URL / SUPABASE_PUBLISHABLE_KEY. Copy apps/web/.env.example to .env.local.');
  }
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
