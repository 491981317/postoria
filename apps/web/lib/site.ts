// Site-wide settings. Placeholders until the company, domain and Apple accounts exist;
// set the env vars (see .env.example) instead of editing code.

export const SITE = {
  name: 'Postoria',
  /** Legal entity shown in the Privacy Policy and Terms. */
  company: process.env.NEXT_PUBLIC_COMPANY_NAME ?? '[Company Name]',
  /** US state whose law governs the Terms. */
  governingState: process.env.NEXT_PUBLIC_GOVERNING_STATE ?? '[State]',
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? 'contact@yourdomain.com',
  /** "Last updated" date on the legal pages. Update when their content changes. */
  legalUpdated: 'November 29, 2026',
  /** Numeric App Store ID, once the app is published (enables Safari's Smart App Banner). */
  appStoreId: process.env.NEXT_PUBLIC_APP_STORE_ID,
} as const;

/** Apple Team ID + bundle ID, for Universal Links (apple-app-site-association). */
export const APPLE_APP = {
  teamId: process.env.APPLE_TEAM_ID,
  bundleId: process.env.IOS_BUNDLE_ID ?? 'com.example.postoria',
};
