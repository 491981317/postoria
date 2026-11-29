import 'server-only';

import { readFile } from 'node:fs/promises';
import path from 'node:path';

import { PKPass } from 'passkit-generator';

import { fetchCardImage } from './fetch-image';
import { displayValue } from './format';
import { SITE } from './site';
import { displayName, FIELD_TYPE_LABELS, themeOf, type PublicCard } from './types';
import { sortedFields } from './cards';

/**
 * Apple Wallet pass signing material. All come from the Apple Developer account:
 *   APPLE_PASS_TYPE_ID         e.g. pass.com.yourcompany.postoria
 *   APPLE_TEAM_ID              10-character Team ID
 *   APPLE_PASS_CERT            Pass Type ID certificate, PEM, base64-encoded
 *   APPLE_PASS_KEY             its private key, PEM, base64-encoded
 *   APPLE_PASS_KEY_PASSPHRASE  private key passphrase (optional)
 *   APPLE_WWDR_CERT            Apple WWDR G4 intermediate certificate, PEM, base64-encoded
 * Never commit these; set them in .env.local / the hosting provider.
 */
function passConfig() {
  const e = process.env;
  if (!e.APPLE_PASS_TYPE_ID || !e.APPLE_TEAM_ID || !e.APPLE_PASS_CERT || !e.APPLE_PASS_KEY || !e.APPLE_WWDR_CERT) {
    return null;
  }
  const pem = (b64: string) => Buffer.from(b64, 'base64').toString('utf8');
  return {
    passTypeIdentifier: e.APPLE_PASS_TYPE_ID,
    teamIdentifier: e.APPLE_TEAM_ID,
    certificates: {
      signerCert: pem(e.APPLE_PASS_CERT),
      signerKey: pem(e.APPLE_PASS_KEY),
      signerKeyPassphrase: e.APPLE_PASS_KEY_PASSPHRASE,
      wwdr: pem(e.APPLE_WWDR_CERT),
    },
  };
}

export const isWalletConfigured = () => passConfig() !== null;

const ASSET_DIR = path.join(process.cwd(), 'lib', 'pass-assets');
const ASSETS = ['icon.png', 'icon@2x.png', 'icon@3x.png', 'logo.png', 'logo@2x.png', 'logo@3x.png'];

function rgb(hex: string) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.replace(/(.)/g, '$1$1') : h, 16);
  return `rgb(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255})`;
}

/** Builds a signed .pkpass for a public card, or null if Wallet isn't configured. */
export async function buildWalletPass(card: PublicCard, cardUrl: string): Promise<Buffer | null> {
  const config = passConfig();
  if (!config) return null;

  const theme = themeOf(card);
  const fields = sortedFields(card).filter((f) => f.value.trim());
  const name = displayName(card);
  const value = (type: string) => fields.find((f) => f.type === type);

  const buffers: Record<string, Buffer> = {};
  for (const file of ASSETS) buffers[file] = await readFile(path.join(ASSET_DIR, file));

  // Wallet only accepts PNG images; JPEG photos are skipped.
  const photo = await fetchCardImage(card.photo_path, 500_000);
  if (photo?.contentType.includes('png')) buffers['thumbnail.png'] = photo.buffer;

  buffers['pass.json'] = Buffer.from(
    JSON.stringify({
      formatVersion: 1,
      passTypeIdentifier: config.passTypeIdentifier,
      teamIdentifier: config.teamIdentifier,
      organizationName: SITE.name,
      description: `${name} – business card`,
      generic: {},
    }),
  );

  const pass = new PKPass(buffers, config.certificates, {
    serialNumber: card.id,
    backgroundColor: rgb(theme.background),
    foregroundColor: rgb(theme.foreground),
    labelColor: rgb(theme.accent),
    sharingProhibited: false,
  });

  pass.primaryFields.push({ key: 'name', label: 'NAME', value: name });
  const role = value('job_title');
  const company = value('company');
  if (role) pass.secondaryFields.push({ key: 'title', label: 'TITLE', value: role.value });
  if (company) pass.secondaryFields.push({ key: 'company', label: 'COMPANY', value: company.value });
  const phone = value('phone');
  const email = value('email');
  if (phone) pass.auxiliaryFields.push({ key: 'phone', label: 'PHONE', value: displayValue(phone) });
  if (email) pass.auxiliaryFields.push({ key: 'email', label: 'EMAIL', value: email.value });

  fields.forEach((f, i) =>
    pass.backFields.push({ key: `f${i}`, label: f.label || FIELD_TYPE_LABELS[f.type], value: displayValue(f) }),
  );
  pass.backFields.push({ key: 'link', label: 'CARD LINK', value: cardUrl });

  pass.setBarcodes({
    message: cardUrl,
    format: 'PKBarcodeFormatQR',
    messageEncoding: 'iso-8859-1',
    altText: 'Scan to save my card',
  });

  return pass.getAsBuffer();
}
