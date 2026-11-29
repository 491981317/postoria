import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { getPublicCard, sortedFields } from '@/lib/cards';
import { displayValue, fieldHref } from '@/lib/format';
import { FIELD_TYPE_LABELS, themeOf } from '@/lib/types';

import styles from './page.module.css';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const card = await getPublicCard(id);
  return {
    title: card ? card.title : 'Card not found',
    // Card pages are shared by link and shouldn't show up in search results.
    robots: { index: false, follow: false },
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
  const fields = sortedFields(card).filter((f) => f.value.trim());

  return (
    <main className={styles.page}>
      <section className={styles.card} style={{ background: theme.background, color: theme.foreground }}>
        <h1 className={styles.title}>{card.title}</h1>
        <div className={styles.stripe} style={{ background: theme.accent }} />
      </section>

      <ul className={styles.fields}>
        {fields.map((f, i) => {
          const href = fieldHref(f);
          return (
            <li key={`${f.order}-${i}`} className={styles.field}>
              <span className={styles.label}>{f.label || FIELD_TYPE_LABELS[f.type]}</span>
              {href ? (
                <a
                  href={href}
                  className={styles.value}
                  {...(EXTERNAL.has(f.type) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                >
                  {displayValue(f)}
                </a>
              ) : (
                <span className={styles.value}>{displayValue(f)}</span>
              )}
            </li>
          );
        })}
      </ul>

      <a className={styles.save} href={`/c/${card.id}/vcard`} download>
        Add to Contacts
      </a>
    </main>
  );
}
