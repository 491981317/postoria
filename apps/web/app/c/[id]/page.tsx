import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { getPublicCard, sortedFields } from '@/lib/cards';
import type { CardField } from '@/lib/types';

import styles from './page.module.css';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const card = await getPublicCard(id);
  return {
    title: card ? card.title : '名片不存在',
    // 名片页不希望被搜索引擎收录
    robots: { index: false, follow: false },
  };
}

function hrefFor(f: CardField): string | undefined {
  const v = f.value.trim();
  if (f.type === 'phone') return `tel:${v.replace(/[^\d+]/g, '')}`;
  if (f.type === 'email') return `mailto:${v}`;
  if (f.type === 'link') return /^https?:\/\//i.test(v) ? v : `https://${v}`;
  return undefined;
}

export default function CardPage({ params }: Props) {
  return (
    <Suspense fallback={<main className={styles.page} />}>
      <CardContent params={params} />
    </Suspense>
  );
}

async function CardContent({ params }: Props) {
  const { id } = await params;
  const card = await getPublicCard(id);
  if (!card) notFound();

  const fields = sortedFields(card).filter((f) => f.value.trim());

  return (
    <main className={styles.page}>
      <section
        className={styles.card}
        style={{ background: card.theme.background, color: card.theme.foreground }}
      >
        <h1 className={styles.title}>{card.title}</h1>
        <div className={styles.stripe} style={{ background: card.theme.accent }} />
      </section>

      <ul className={styles.fields}>
        {fields.map((f) => {
          const href = hrefFor(f);
          return (
            <li key={`${f.order}-${f.label}`} className={styles.field}>
              <span className={styles.label}>{f.label}</span>
              {href ? (
                <a href={href} className={styles.value} target={f.type === 'link' ? '_blank' : undefined} rel="noopener noreferrer">
                  {f.value}
                </a>
              ) : (
                <span className={styles.value}>{f.value}</span>
              )}
            </li>
          );
        })}
      </ul>

      <a className={styles.save} href={`/c/${card.id}/vcard`} download>
        保存到通讯录
      </a>
    </main>
  );
}
