import type { Metadata } from 'next';

import { LegalPage } from '@/components/LegalPage';
import { SITE } from '@/lib/site';

export const metadata: Metadata = { title: `Privacy Policy – ${SITE.name}` };

// Template written to match what the app actually does. Have it reviewed by counsel
// before launch, and update it whenever data handling changes.
export default function PrivacyPage() {
  const mail = <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>;
  return (
    <LegalPage title="Privacy Policy">
      <p>
        This Privacy Policy explains how {SITE.operatorIntro} (“we”, “us”), collects, uses and shares information when you use
        the {SITE.name} mobile app and website (the “Service”).
      </p>

      <h2>Information we collect</h2>
      <h3>Information you provide</h3>
      <ul>
        <li>
          <strong>Account information:</strong> your email address. If you use Sign in with Apple, Apple shares your
          email address (or a private relay address) and, the first time, your name.
        </li>
        <li>
          <strong>Card content:</strong> anything you add to your cards, such as your name, job title, company, phone
          number, email, website, social profiles, address, notes, photo and logo.
        </li>
        <li>
          <strong>Saved cards and notes:</strong> the cards you save from other people and any private notes you add to
          them.
        </li>
        <li>
          <strong>Display name:</strong> the name you set in Settings.
        </li>
      </ul>
      <h3>Information collected automatically</h3>
      <ul>
        <li>
          <strong>Technical data:</strong> our service providers log technical information such as IP address, device and
          browser type, and request times, to operate and secure the Service.
        </li>
      </ul>
      <h3>Device permissions</h3>
      <ul>
        <li>
          <strong>Camera:</strong> used only on your device to scan QR codes. We do not record or upload camera images.
        </li>
        <li>
          <strong>Photos:</strong> only the images you choose for your card are uploaded.
        </li>
      </ul>
      <p>We do not use third-party advertising or analytics SDKs, and we do not track you across other apps or websites.</p>

      <h2>How we use information</h2>
      <ul>
        <li>To provide the Service: create and display your cards, let you save others’ cards, and sync across devices.</li>
        <li>To send sign-in codes and essential service messages.</li>
        <li>To keep the Service secure, prevent abuse, and fix problems.</li>
        <li>To respond to your requests and comply with the law.</li>
      </ul>

      <h2>What other people can see</h2>
      <p>
        A card marked <strong>Public</strong> can be viewed by anyone who has its link or QR code, and they can save it
        to their contacts, their {SITE.name} wallet, or Apple Wallet. Card links are random and are not listed or
        searchable, but anyone you share a link with can pass it on. Private cards are visible only to you. Notes on
        saved cards are visible only to you.
      </p>
      <p>
        When someone saves your card, they keep the details shown on it. If you later make the card private or delete
        it, it disappears from their {SITE.name} wallet, but copies already added to their phone’s contacts or Apple
        Wallet are under their control.
      </p>

      <h2>How we share information</h2>
      <p>We do not sell your personal information and we do not share it for cross-context behavioral advertising.</p>
      <p>We share information only with service providers that process it on our behalf:</p>
      <ul>
        <li>Supabase – database, authentication and file storage (hosted in the United States)</li>
        <li>Resend – delivery of sign-in emails</li>
        <li>Our website hosting provider – serving card pages</li>
        <li>Apple – Sign in with Apple and Apple Wallet, if you use them</li>
      </ul>
      <p>We may also disclose information if required by law, or to protect the rights and safety of users and others.</p>

      <h2>Retention and deletion</h2>
      <p>
        We keep your information while your account exists. You can delete a card at any time, and you can delete your
        account in the app under <strong>Settings → Delete Account</strong>. Deleting your account permanently removes
        your account, cards, saved cards, notes and images. Residual copies may remain in our providers’ backups and logs
        for a limited period before being overwritten.
      </p>

      <h2>Your rights</h2>
      <p>
        You can access and correct your information in the app at any time. Depending on where you live, you may have
        additional rights.
      </p>
      <h3>California residents</h3>
      <p>
        Under the California Consumer Privacy Act (as amended by the CPRA), you have the right to know what personal
        information we collect, use and disclose; to request deletion; to correct inaccurate information; and to opt out
        of the sale or sharing of personal information (we do not sell or share it). We will not discriminate against you
        for exercising these rights. The categories of personal information we collect are identifiers (such as email
        address), professional information you choose to add, images, and internet activity information (technical
        logs), for the purposes described above.
      </p>
      <h3>Other U.S. states</h3>
      <p>
        Residents of other states with consumer privacy laws (such as Virginia, Colorado, Connecticut, Utah and Texas)
        may have similar rights, including the right to appeal our decision on a request.
      </p>
      <p>To make a request, contact us at {mail}. We may need to verify your identity before responding.</p>

      <h2>Children</h2>
      <p>
        The Service is not directed to children under 13, and we do not knowingly collect personal information from
        them. If you believe a child has given us personal information, contact us and we will delete it.
      </p>

      <h2>Security</h2>
      <p>
        We use industry-standard measures, including encryption in transit and access controls that limit each account
        to its own data. No method of transmission or storage is completely secure.
      </p>

      <h2>Changes</h2>
      <p>
        We may update this policy. If we make material changes, we will notify you in the app or by email before they
        take effect.
      </p>

      <h2>Contact</h2>
      <p>
        {SITE.name} is operated by {SITE.company}. Contact: {mail}
      </p>
    </LegalPage>
  );
}
