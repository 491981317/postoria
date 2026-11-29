import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { ShareButton } from '@/components/ShareButton';
import { SiteFooter } from '@/components/SiteFooter';
import { getPublicCard, sortedFields } from '@/lib/cards';
import { displayValue, fieldHref } from '@/lib/format';
import { fieldIcon, Icon } from '@/lib/icons';
import { imageUrl } from '@/lib/images';
import { SITE } from '@/lib/site';
import { displayName, FIELD_TYPE_LABELS, initials, themeOf, type PublicCard } from '@/lib/types';
import { isWalletConfigured } from '@/lib/wallet-pass';

import styles from './page.module.css';

type Props = { params: Promise<{ id: string }> };

function subtitle(card: PublicCard) {
  const fields = sortedFields(card);
  return [fields.find((f) => f.type === 'job_title')?.value, fields.find((f) => f.type === 'company')?.value]
    .filter(Boolean)
    .join(' · ');
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const card = await getPublicCard(id);
  if (!card) return { title: 'Card not found', robots: { index: false, follow: false } };

  const name = displayName(card);
  const description = subtitle(card) || `${name}’s digital business card`;
  return {
    title: `${name} – ${SITE.name}`,
    description,
    // Card pages are shared by link and shouldn't show up in search results.
    robots: { index: false, follow: false },
    // iMessage / Slack / social link previews. The image comes from opengraph-image.tsx.
    openGraph: { type: 'profile', title: name, description, siteName: SITE.name },
    twitter: { card: 'summary_large_image', title: name, description },
    // Safari "Open in app" banner once the app is on the App Store.
    ...(SITE.appStoreId
      ? { itunes: { appId: SITE.appStoreId, appArgument: `/c/${card.id}` } }
      : {}),
  };
}

export default function CardPage({ params }: Props) {
  return (
    <Suspense fallback={<main className={styles.page} />}>
      <CardContent params={params} />
    </Suspense>
  );
}

const EXTERNAL = new Set(['link', 'linkedin', 'instagram', 'x', 'address']);

async function CardContent({ params }: Props) {
  const { id } = await params;
  const card = await getPublicCard(id);
  if (!card) notFound();

  const theme = themeOf(card);
  const name = displayName(card);
  const fields = sortedFields(card).filter((f) => f.value.trim());
  const listed = fields.filter((f) => f.type !== 'job_title' && f.type !== 'company');
  const photo = imageUrl(card.photo_path);
  const logo = imageUrl(card.logo_path);
  const wallet = isWalletConfigured();

  return (
    <>
      <div
        className={styles.backdrop}
        style={{ background: `linear-gradient(180deg, ${theme.background} 0%, ${theme.background}00 100%)` }}
        aria-hidden="true"
      />
      <main className={styles.page}>
        <section
          className={styles.card}
          style={{ background: theme.background, color: theme.foreground }}
          aria-label={`${name}’s business card`}
        >
          <div className={styles.blob} style={{ background: theme.accent }} />
          <div className={styles.cardTop}>
            {photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photo} alt="" className={styles.avatar} style={{ borderColor: theme.accent }} />
            ) : (
              <div className={styles.initials} style={{ background: theme.accent, color: theme.background }}>
                {initials(name)}
              </div>
            )}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {logo ? <img src={logo} alt="" className={styles.logo} /> : null}
          </div>
          <div>
            <h1 className={styles.name}>{name}</h1>
            {subtitle(card) ? <p className={styles.role}>{subtitle(card)}</p> : null}
          </div>
          <div className={styles.stripe} style={{ background: theme.accent }} />
        </section>

        <div className={styles.actions}>
          <a className={`${styles.button} ${styles.primary}`} href={`/c/${card.id}/vcard`} download>
            <Icon name="person" size={18} />
            Add to Contacts
          </a>
          {wallet ? (
            <a className={`${styles.button} ${styles.dark}`} href={`/c/${card.id}/pass`}>
              <Icon name="wallet" size={18} />
              Add to Apple Wallet
            </a>
          ) : null}
          <ShareButton title={name} className={`${styles.button} ${styles.secondary}`} />
        </div>

        {listed.length ? (
          <ul className={styles.fields}>
            {listed.map((f, i) => {
              const href = fieldHref(f);
              const content = (
                <>
                  <span className={styles.icon}>
                    <Icon name={fieldIcon(f.type)} size={18} />
                  </span>
                  <span className={styles.text}>
                    <span className={styles.label}>{f.label || FIELD_TYPE_LABELS[f.type]}</span>
                    <span className={styles.value}>{displayValue(f)}</span>
                  </span>
                </>
              );
              return (
                <li key={`${f.order}-${i}`}>
                  {href ? (
                    <a
                      href={href}
                      className={`${styles.field} ${styles.fieldLink}`}
                      {...(EXTERNAL.has(f.type) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    >
                      {content}
                    </a>
                  ) : (
                    <div className={styles.field}>{content}</div>
                  )}
                </li>
              );
            })}
          </ul>
        ) : null}

        <Link href="/" className={styles.promo}>
          <Icon name="qr" size={18} />
          Create your own free {SITE.name}
        </Link>
      </main>
      <SiteFooter />
    </>
  );
}
