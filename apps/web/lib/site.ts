// Site-wide settings. Env vars (see .env.example) override these defaults.

export const SITE = {
  name: 'Postoria',
  /** Who operates the service (individual developer, no company). Shown in the legal pages. */
  company: process.env.NEXT_PUBLIC_COMPANY_NAME ?? 'Miaomiao Gong',
  /** How the operator is introduced at the top of the legal pages. */
  operatorIntro: process.env.NEXT_PUBLIC_OPERATOR_INTRO ?? 'Miaomiao Gong, an individual developer based in Utah',
  /** US state whose law governs the Terms. */
  governingState: process.env.NEXT_PUBLIC_GOVERNING_STATE ?? 'Utah',
  /** Forwarded to the operator's personal inbox (Porkbun email forwarding). */
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? 'support@postoria.us.com',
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
