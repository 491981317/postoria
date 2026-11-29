import { ImageResponse } from 'next/og';

import { getPublicCard, sortedFields } from '@/lib/cards';
import { imageUrl } from '@/lib/images';
import { SITE } from '@/lib/site';
import { displayName, initials, themeOf } from '@/lib/types';

// Link preview image (iMessage, Slack, LinkedIn…) for /c/<id>.
export const alt = 'Digital business card';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const card = await getPublicCard(id);

  if (!card) {
    return new ImageResponse(
      (
        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0B1220', color: '#fff', fontSize: 72, fontWeight: 800 }}>
          {SITE.name}
        </div>
      ),
      size,
    );
  }

  const theme = themeOf(card);
  const name = displayName(card);
  const fields = sortedFields(card);
  const role = [fields.find((f) => f.type === 'job_title')?.value, fields.find((f) => f.type === 'company')?.value]
    .filter(Boolean)
    .join(' · ');
  const photo = imageUrl(card.photo_path);

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#0B1220',
        }}
      >
        <div
          style={{
            width: 980,
            height: 560,
            borderRadius: 48,
            background: theme.background,
            color: theme.foreground,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: 64,
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div style={{ position: 'absolute', top: -160, right: -120, width: 460, height: 460, borderRadius: 230, background: theme.accent, opacity: 0.22, display: 'flex' }} />
          {photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photo} alt="" width={150} height={150} style={{ borderRadius: 75, border: `6px solid ${theme.accent}`, objectFit: 'cover' }} />
          ) : (
            <div style={{ width: 150, height: 150, borderRadius: 75, background: theme.accent, color: theme.background, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 800 }}>
              {initials(name)}
            </div>
          )}
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ fontSize: 84, fontWeight: 800, letterSpacing: -2, lineHeight: 1.05 }}>{name}</div>
            {role ? <div style={{ fontSize: 40, opacity: 0.85, marginTop: 12 }}>{role}</div> : null}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ width: 72, height: 8, borderRadius: 4, background: theme.accent, display: 'flex' }} />
            <div style={{ fontSize: 30, fontWeight: 700, opacity: 0.8 }}>{SITE.name}</div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
