import { Image, StyleSheet, Text, View, type ViewStyle } from 'react-native';

import { imageUrl } from '@/lib/images';
import { S as STR } from '@/lib/strings';
import { displayName, initials, sortedFields, themeOf, type PublicCard } from '@/types/card';
import { R, shadow } from '@/theme';

/** US business card ratio (3.5 × 2 in). */
export const CARD_RATIO = 1.75;

type CardLike = Pick<PublicCard, 'title' | 'fields' | 'theme' | 'photo_path' | 'logo_path'> & { is_public?: boolean };

/** Local image URIs override stored paths (used by the editor before upload). */
export function CardFace({
  card,
  photoUri,
  logoUri,
  style,
  compact,
}: {
  card: CardLike;
  photoUri?: string | null;
  logoUri?: string | null;
  style?: ViewStyle;
  /** Smaller type for previews. */
  compact?: boolean;
}) {
  const theme = themeOf(card);
  const fields = sortedFields(card);
  const name = displayName(card);
  const role = fields.find((f) => f.type === 'job_title')?.value;
  const company = fields.find((f) => f.type === 'company')?.value;
  const contact = fields.find((f) => f.type === 'email')?.value ?? fields.find((f) => f.type === 'link')?.value;
  const photo = photoUri ?? imageUrl(card.photo_path);
  const logo = logoUri ?? imageUrl(card.logo_path);
  const avatarSize = compact ? 40 : 52;

  return (
    <View style={[styles.card, { backgroundColor: theme.background }, shadow(2), style]}>
      {/* Soft decorative circles for depth. */}
      <View style={[styles.blob, { backgroundColor: theme.accent, top: -60, right: -40 }]} />
      <View style={[styles.blob, styles.blobSmall, { backgroundColor: theme.foreground, bottom: -50, left: -30 }]} />

      <View style={styles.top}>
        <View style={[styles.avatar, { width: avatarSize, height: avatarSize, borderColor: theme.accent }]}>
          {photo ? (
            <Image source={{ uri: photo }} style={styles.avatarImage} accessibilityIgnoresInvertColors />
          ) : (
            <Text style={[styles.initials, { color: theme.background, backgroundColor: theme.accent, fontSize: compact ? 15 : 19 }]}>
              {initials(name)}
            </Text>
          )}
        </View>
        <View style={styles.titleBlock}>
          <Text style={[styles.name, { color: theme.foreground, fontSize: compact ? 17 : 20 }]} numberOfLines={1}>
            {name}
          </Text>
          {role || company ? (
            <Text style={[styles.role, { color: theme.foreground }]} numberOfLines={1}>
              {[role, company].filter(Boolean).join(' · ')}
            </Text>
          ) : null}
        </View>
        {logo ? <Image source={{ uri: logo }} style={styles.logo} resizeMode="contain" /> : null}
        {card.is_public === false ? (
          <View style={[styles.badge, { borderColor: theme.accent }]}>
            <Text style={[styles.badgeText, { color: theme.accent }]}>{STR.wallet.private}</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.bottom}>
        <View style={[styles.stripe, { backgroundColor: theme.accent }]} />
        {contact && !compact ? (
          <Text style={[styles.contact, { color: theme.foreground }]} numberOfLines={1}>
            {contact}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    aspectRatio: CARD_RATIO,
    borderRadius: R.xl,
    padding: 18,
    overflow: 'hidden',
    justifyContent: 'space-between',
  },
  blob: { position: 'absolute', width: 180, height: 180, borderRadius: 90, opacity: 0.18 },
  blobSmall: { width: 140, height: 140, borderRadius: 70, opacity: 0.06 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { borderRadius: 999, borderWidth: 2, overflow: 'hidden' },
  avatarImage: { width: '100%', height: '100%' },
  initials: { flex: 1, textAlign: 'center', textAlignVertical: 'center', fontWeight: '800', lineHeight: 48 },
  titleBlock: { flex: 1, gap: 2 },
  name: { fontWeight: '800', letterSpacing: -0.3 },
  role: { fontSize: 14, opacity: 0.85 },
  logo: { width: 44, height: 44, borderRadius: 8 },
  badge: { borderWidth: 1, borderRadius: R.pill, paddingHorizontal: 8, paddingVertical: 2 },
  badgeText: { fontSize: 11, fontWeight: '700' },
  bottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  stripe: { width: 36, height: 4, borderRadius: 2 },
  contact: { fontSize: 13, opacity: 0.85, flexShrink: 1 },
});
