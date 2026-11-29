import Link from 'next/link';

import { SITE } from '@/lib/site';

import styles from './SiteFooter.module.css';

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <nav className={styles.links} aria-label="Legal">
        <Link href="/">{SITE.name}</Link>
        <span aria-hidden="true">·</span>
        <Link href="/privacy">Privacy</Link>
        <span aria-hidden="true">·</span>
        <Link href="/terms">Terms</Link>
      </nav>
      <p>
        © {SITE.legalUpdated.slice(-4)} {SITE.company}
      </p>
    </footer>
  );
}
