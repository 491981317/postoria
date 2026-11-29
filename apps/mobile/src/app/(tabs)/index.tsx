import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useCards } from '@/data/CardsContext';
import type { Card } from '@/types/card';

const CARD_HEIGHT = 200;
/** 每张卡片露出的高度（Wallet 风格堆叠） */
const PEEK = 72;

export default function WalletScreen() {
  const { cards } = useCards();

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={{ height: PEEK * (cards.length - 1) + CARD_HEIGHT }}>
        {cards.map((card, index) => (
          <WalletCard key={card.id} card={card} top={index * PEEK} zIndex={index} />
        ))}
      </View>
      {cards.length === 0 && <Text style={styles.empty}>还没有名片</Text>}
    </ScrollView>
  );
}

function WalletCard({ card, top, zIndex }: { card: Card; top: number; zIndex: number }) {
  const subtitle = card.fields.find((f) => f.type === 'company' || f.type === 'job_title')?.value;
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/card/[id]', params: { id: card.id } })}
      style={({ pressed }) => [
        styles.card,
        { top, zIndex, backgroundColor: card.theme.background },
        pressed && { transform: [{ translateY: -6 }] },
      ]}
    >
      <View style={styles.cardHeader}>
        <Text style={[styles.cardTitle, { color: card.theme.foreground }]} numberOfLines={1}>
          {card.title}
        </Text>
        {!card.is_public && <Text style={[styles.badge, { color: card.theme.accent }]}>私密</Text>}
      </View>
      {subtitle ? (
        <Text style={[styles.cardSubtitle, { color: card.theme.foreground }]} numberOfLines={1}>
          {subtitle}
        </Text>
      ) : null}
      <View style={[styles.stripe, { backgroundColor: card.theme.accent }]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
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
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardTitle: { fontSize: 18, fontWeight: '700', flex: 1 },
  cardSubtitle: { fontSize: 14, opacity: 0.8, marginTop: 6 },
  badge: { fontSize: 12, fontWeight: '600', marginLeft: 8 },
  stripe: { position: 'absolute', left: 18, bottom: 18, width: 40, height: 4, borderRadius: 2 },
  empty: { textAlign: 'center', color: '#888', marginTop: 40 },
});
