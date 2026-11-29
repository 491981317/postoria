import Link from 'next/link';
import type { ReactNode } from 'react';

import { SiteFooter } from '@/components/SiteFooter';
import { SITE } from '@/lib/site';

import styles from './LegalPage.module.css';

const isDraft = SITE.company.startsWith('[');

export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <main className={styles.page}>
        <Link href="/" className={styles.brand}>
          {SITE.name}
        </Link>
        <h1>{title}</h1>
        <p className={styles.updated}>Last updated: {SITE.legalUpdated}</p>
        {isDraft ? (
          <p className={styles.draft} role="note">
            Draft: company details are placeholders and this document has not yet been reviewed by counsel.
          </p>
        ) : null}
        <article className={styles.body}>{children}</article>
      </main>
      <SiteFooter />
    </>
  );
}
