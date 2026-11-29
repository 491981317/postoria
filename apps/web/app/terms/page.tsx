import type { Metadata } from 'next';
import Link from 'next/link';

import { LegalPage } from '@/components/LegalPage';
import { SITE } from '@/lib/site';

export const metadata: Metadata = { title: `Terms of Service – ${SITE.name}` };

// Template. Have it reviewed by counsel before launch (in particular governing law,
// dispute resolution and liability limits for your state).
export default function TermsPage() {
  const mail = <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>;
  return (
    <LegalPage title="Terms of Service">
      <p>
        These Terms of Service (“Terms”) govern your use of the {SITE.name} mobile app and website (the “Service”)
        provided by {SITE.operatorIntro} (“we”, “us”). By using the Service you agree to these Terms and to our{' '}
        <Link href="/privacy">Privacy Policy</Link>.
      </p>

      <h2>1. Eligibility and accounts</h2>
      <p>
        You must be at least 13 years old to use the Service, and if you are under 18 you need a parent or guardian’s
        permission. You are responsible for activity on your account and for keeping access to your email or Apple ID
        secure.
      </p>

      <h2>2. Your content</h2>
      <p>
        You own the information, photos and logos you add to your cards (“Your Content”). You give us a worldwide,
        non-exclusive, royalty-free license to host, store, display and transmit Your Content only as needed to run the
        Service — for example, to show a public card to people who open its link, and to generate contact files and
        Apple Wallet passes.
      </p>
      <p>
        You confirm that you have the right to share Your Content, and that it is accurate and does not infringe anyone
        else’s rights. Only add logos and trademarks you are authorized to use.
      </p>

      <h2>3. Public cards and saved cards</h2>
      <p>
        Anyone with the link or QR code of a public card can view it and save it. Cards you save from others are for your
        personal and professional networking. Do not use them to send spam, sell or publish other people’s information,
        or otherwise misuse it.
      </p>

      <h2>4. Acceptable use</h2>
      <p>You agree not to:</p>
      <ul>
        <li>impersonate any person or organization, or misrepresent your affiliation;</li>
        <li>post unlawful, harassing, hateful, sexually explicit or misleading content;</li>
        <li>scrape, crawl or try to enumerate cards, or access data that isn’t yours;</li>
        <li>interfere with, overload or try to break the security of the Service;</li>
        <li>use the Service to send unsolicited messages or for any illegal purpose.</li>
      </ul>
      <p>We may remove content or suspend accounts that violate these Terms.</p>

      <h2>5. Termination</h2>
      <p>
        You can stop using the Service and delete your account at any time in Settings. We may suspend or end your access
        if you violate these Terms or if we discontinue the Service. Sections that by their nature should survive
        termination will survive.
      </p>

      <h2>6. Disclaimers</h2>
      <p>
        The Service is provided “as is” and “as available”, without warranties of any kind, express or implied, including
        merchantability, fitness for a particular purpose and non-infringement. We don’t guarantee that the Service will
        be uninterrupted or error-free, or that information on other people’s cards is accurate.
      </p>

      <h2>7. Limitation of liability</h2>
      <p>
        To the fullest extent permitted by law, {SITE.company} will not be liable for any indirect, incidental, special,
        consequential or punitive damages, or for lost profits, data or goodwill. Our total liability for any claim
        relating to the Service will not exceed the greater of US$50 or the amount you paid us in the 12 months before the
        claim. Some states do not allow these limitations, so they may not apply to you.
      </p>

      <h2>8. Indemnity</h2>
      <p>
        You agree to defend and indemnify {SITE.company} against claims arising from Your Content or your violation of
        these Terms.
      </p>

      <h2>9. Apple App Store</h2>
      <p>If you downloaded the app from the Apple App Store:</p>
      <ul>
        <li>These Terms are between you and {SITE.company}, not Apple. Apple is not responsible for the app or its content.</li>
        <li>
          Your license to use the app is limited to Apple-branded devices you own or control, as permitted by the App
          Store Terms of Service.
        </li>
        <li>Apple has no obligation to provide maintenance or support for the app.</li>
        <li>
          If the app fails to conform to any applicable warranty, you may notify Apple for a refund of the purchase price
          (if any); to the maximum extent permitted by law, Apple has no other warranty obligation.
        </li>
        <li>
          Apple is not responsible for addressing any claims relating to the app, including product liability, legal or
          regulatory compliance, or consumer protection claims, or for any third-party intellectual property claims.
        </li>
        <li>You represent that you are not located in a U.S.-embargoed country or on a U.S. government restricted-party list.</li>
        <li>Apple and its subsidiaries are third-party beneficiaries of these Terms and may enforce them against you.</li>
      </ul>

      <h2>10. Governing law</h2>
      <p>
        These Terms are governed by the laws of the State of {SITE.governingState}, without regard to its conflict-of-law
        rules. Any dispute will be brought in the state or federal courts located in {SITE.governingState}, and you and
        we consent to their jurisdiction.
      </p>

      <h2>11. Changes</h2>
      <p>
        We may update these Terms. If changes are material, we will notify you in the app or by email before they take
        effect. Continuing to use the Service after that means you accept the updated Terms.
      </p>

      <h2>12. Contact</h2>
      <p>
        {SITE.name} is operated by {SITE.company}. Contact: {mail}
      </p>
    </LegalPage>
  );
}
