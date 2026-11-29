import { SiteFooter } from '@/components/SiteFooter';
import { Icon } from '@/lib/icons';
import { SITE } from '@/lib/site';

import styles from './page.module.css';

const FEATURES = [
  { icon: 'qr', title: 'Share with a scan', body: 'Your card has its own QR code. Anyone can open it with their iPhone camera — no app needed.' },
  { icon: 'person', title: 'Saves to Contacts', body: 'One tap adds your name, number, email and photo straight to their address book.' },
  { icon: 'wallet', title: 'Apple Wallet ready', body: 'Keep your card in Apple Wallet so it’s always one double-click away.' },
  { icon: 'shield', title: 'Private by design', body: 'Card links are random and never listed. Make a card private or delete it anytime.' },
];

export default function Home() {
  const appStoreUrl = SITE.appStoreId ? `https://apps.apple.com/app/id${SITE.appStoreId}` : null;
  return (
    <>
      <main className={styles.page}>
        <section className={styles.hero}>
          <div className={styles.cards} aria-hidden="true">
            <div className={`${styles.card} ${styles.back}`} />
            <div className={`${styles.card} ${styles.front}`}>
              <div className={styles.avatar}>AM</div>
              <div>
                <div className={styles.cardName}>Alex Morgan</div>
                <div className={styles.cardRole}>Product Manager · Acme Inc.</div>
              </div>
              <div className={styles.cardQr}>
                <Icon name="qr" size={40} />
              </div>
            </div>
          </div>
          <h1 className={styles.title}>
            Your business card,
            <br />
            always in your pocket.
          </h1>
          <p className={styles.lead}>
            {SITE.name} is the simplest way to share your contact details in person. Show your QR code — they tap once
            to save you.
          </p>
          {appStoreUrl ? (
            <a className={styles.cta} href={appStoreUrl}>
              Download on the App Store
            </a>
          ) : (
            <span className={`${styles.cta} ${styles.soon}`}>Coming soon to the App Store</span>
          )}
        </section>

        <section className={styles.features}>
          {FEATURES.map((f) => (
            <div key={f.title} className={styles.feature}>
              <span className={styles.featureIcon}>
                <Icon name={f.icon} size={22} />
              </span>
              <h2>{f.title}</h2>
              <p>{f.body}</p>
            </div>
          ))}
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
