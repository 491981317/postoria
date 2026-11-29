import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';

import { useCards } from '@/data/CardsContext';
import { publicCardUrl } from '@/lib/config';
import { fieldToUrl } from '@/lib/fieldLinks';

export default function CardDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getCard } = useCards();
  const card = getCard(id);

  if (!card) {
    return (
      <View style={styles.center}>
        <Text>名片不存在</Text>
      </View>
    );
  }

  const fields = [...card.fields].sort((a, b) => a.order - b.order);
  const url = publicCardUrl(card.id);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Stack.Screen
        options={{
          title: card.title,
          headerRight: () => (
            <Pressable onPress={() => router.push({ pathname: '/card/edit/[id]', params: { id: card.id } })}>
              <Text style={styles.headerButton}>编辑</Text>
            </Pressable>
          ),
        }}
      />

      <View style={[styles.hero, { backgroundColor: card.theme.background }]}>
        <Text style={[styles.heroTitle, { color: card.theme.foreground }]}>{card.title}</Text>
        <View style={styles.qrBox}>
          {card.is_public ? (
            <QRCode value={url} size={200} />
          ) : (
            <Text style={styles.privateHint}>私密名片不生成二维码</Text>
          )}
        </View>
        {card.is_public && (
          <Text style={[styles.url, { color: card.theme.foreground }]} selectable>
            {url}
          </Text>
        )}
      </View>

      <View style={styles.list}>
        {fields.map((f) => {
          const link = fieldToUrl(f);
          return (
            <Pressable
              key={`${f.order}-${f.label}`}
              disabled={!link}
              onPress={() => link && Linking.openURL(link)}
              style={styles.fieldRow}
            >
              <Text style={styles.fieldLabel}>{f.label}</Text>
              <Text style={[styles.fieldValue, link && styles.fieldLink]} selectable>
                {f.value}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  container: { padding: 16, gap: 16 },
  headerButton: { color: '#007AFF', fontSize: 17, paddingHorizontal: 8 },
  hero: { borderRadius: 16, padding: 20, alignItems: 'center', gap: 16 },
  heroTitle: { fontSize: 22, fontWeight: '700' },
  qrBox: { backgroundColor: '#fff', padding: 16, borderRadius: 12, minHeight: 80, justifyContent: 'center' },
  privateHint: { color: '#666' },
  url: { fontSize: 12, opacity: 0.8 },
  list: { backgroundColor: '#fff', borderRadius: 12, overflow: 'hidden' },
  fieldRow: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#ddd',
  },
  fieldLabel: { fontSize: 12, color: '#888' },
  fieldValue: { fontSize: 16, marginTop: 2 },
  fieldLink: { color: '#007AFF' },
});
