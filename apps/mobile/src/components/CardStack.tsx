import { Pressable, StyleSheet, Text, View } from 'react-native';

import { S } from '@/lib/strings';
import { sortedFields, themeOf, type PublicCard } from '@/types/card';

const CARD_HEIGHT = 190;
/** Visible height of each card in the Wallet-style stack. */
const PEEK = 68;

export function CardStack({
  cards,
  onPress,
}: {
  cards: (PublicCard & { is_public?: boolean })[];
  onPress: (id: string) => void;
}) {
  if (cards.length === 0) return null;
  return (
    <View style={{ height: PEEK * (cards.length - 1) + CARD_HEIGHT }}>
      {cards.map((card, index) => {
        const theme = themeOf(card);
        const fields = sortedFields(card);
        const subtitle = [fields.find((f) => f.type === 'job_title')?.value, fields.find((f) => f.type === 'company')?.value]
          .filter(Boolean)
          .join(' · ');
        return (
          <Pressable
            key={card.id}
            onPress={() => onPress(card.id)}
            accessibilityRole="button"
            accessibilityLabel={card.title}
            style={({ pressed }) => [
              styles.card,
              { top: index * PEEK, zIndex: index, backgroundColor: theme.background },
              pressed && { transform: [{ translateY: -6 }] },
            ]}
          >
            <View style={styles.header}>
              <Text style={[styles.title, { color: theme.foreground }]} numberOfLines={1}>
                {card.title}
              </Text>
              {card.is_public === false && <Text style={[styles.badge, { color: theme.accent }]}>{S.wallet.private}</Text>}
            </View>
            {subtitle ? (
              <Text style={[styles.subtitle, { color: theme.foreground }]} numberOfLines={1}>
                {subtitle}
              </Text>
            ) : null}
            <View style={[styles.stripe, { backgroundColor: theme.accent }]} />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: CARD_HEIGHT,
    borderRadius: 16,
    padding: 18,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: -2 },
    elevation: 4,
  },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontSize: 18, fontWeight: '700', flex: 1 },
  subtitle: { fontSize: 14, opacity: 0.85, marginTop: 6 },
  badge: { fontSize: 12, fontWeight: '600', marginLeft: 8 },
  stripe: { position: 'absolute', left: 18, bottom: 18, width: 40, height: 4, borderRadius: 2 },
});
