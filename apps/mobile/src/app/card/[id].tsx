import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';

import { FieldList } from '@/components/FieldList';
import { HeaderButton } from '@/components/HeaderButton';
import { useCards } from '@/data/CardsContext';
import { publicCardUrl } from '@/lib/config';
import { showError } from '@/lib/confirm';
import { S } from '@/lib/strings';
import { sortedFields, themeOf } from '@/types/card';

export default function MyCardScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getMyCard } = useCards();
  const card = getMyCard(id);

  if (!card) {
    return (
      <View style={styles.center}>
        <Text>{S.detail.notFound}</Text>
      </View>
    );
  }

  const theme = themeOf(card);
  const url = publicCardUrl(card.id);

  const share = () => Share.share({ message: S.detail.shareMessage(card.title, url), url }).catch(showError);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Stack.Screen
        options={{
          title: card.title,
          headerRight: () => (
            <HeaderButton
              label={S.common.edit}
              onPress={() => router.push({ pathname: '/card/edit/[id]', params: { id: card.id } })}
            />
          ),
        }}
      />

      <View style={[styles.hero, { backgroundColor: theme.background }]}>
        <Text style={[styles.heroTitle, { color: theme.foreground }]}>{card.title}</Text>
        {card.is_public ? (
          <>
            <View style={styles.qrBox}>
              <QRCode value={url} size={200} />
            </View>
            <Text style={[styles.url, { color: theme.foreground }]} selectable>
              {url.replace(/^https?:\/\//, '')}
            </Text>
            <Pressable onPress={share} style={[styles.shareButton, { backgroundColor: theme.accent }]}>
              <Text style={[styles.shareText, { color: theme.background }]}>{S.detail.share}</Text>
            </Pressable>
          </>
        ) : (
          <Text style={[styles.privateHint, { color: theme.foreground }]}>{S.detail.privateNoQr}</Text>
        )}
      </View>

      <FieldList fields={sortedFields(card)} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  container: { padding: 16, gap: 16 },
  hero: { borderRadius: 16, padding: 20, alignItems: 'center', gap: 16 },
  heroTitle: { fontSize: 22, fontWeight: '700', textAlign: 'center' },
  qrBox: { backgroundColor: '#fff', padding: 16, borderRadius: 12 },
  url: { fontSize: 12, opacity: 0.8 },
  shareButton: { borderRadius: 20, paddingHorizontal: 28, paddingVertical: 10 },
  shareText: { fontSize: 16, fontWeight: '600' },
  privateHint: { opacity: 0.85, textAlign: 'center' },
});
