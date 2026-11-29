import { router, useNavigation } from 'expo-router';
import { useLayoutEffect } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';

import { CardStack } from '@/components/CardStack';
import { HeaderButton } from '@/components/HeaderButton';
import { useCards } from '@/data/CardsContext';
import { S } from '@/lib/strings';

export default function WalletScreen() {
  const { myCards, saved, loading, error, refresh } = useCards();
  const navigation = useNavigation();

  useLayoutEffect(() => {
    navigation.setOptions({
      headerLeft: () => <HeaderButton label={S.wallet.addFromLink} onPress={() => router.push('/add')} />,
      headerRight: () => <HeaderButton label={S.wallet.newCard} bold onPress={() => router.push('/card/new')} />,
    });
  }, [navigation]);

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />}
    >
      {error ? (
        <Pressable onPress={refresh} style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
          <Text style={styles.retry}>{S.common.retry}</Text>
        </Pressable>
      ) : null}

      <Text style={styles.section}>{S.wallet.myCards}</Text>
      {myCards.length ? (
        <CardStack cards={myCards} onPress={(id) => router.push({ pathname: '/card/[id]', params: { id } })} />
      ) : (
        !loading && <Text style={styles.empty}>{S.wallet.noMyCards}</Text>
      )}

      <Text style={[styles.section, { marginTop: 28 }]}>{S.wallet.saved}</Text>
      {saved.length ? (
        <CardStack
          cards={saved.map((s) => s.card)}
          onPress={(id) => router.push({ pathname: '/saved/[id]', params: { id } })}
        />
      ) : (
        !loading && <Text style={styles.empty}>{S.wallet.noSaved}</Text>
      )}
      <View style={{ height: 24 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  section: { fontSize: 22, fontWeight: '700', marginBottom: 12 },
  empty: { color: '#888', fontSize: 15, paddingVertical: 8 },
  errorBox: { backgroundColor: '#FDECEC', borderRadius: 12, padding: 12, marginBottom: 16, gap: 4 },
  errorText: { color: '#B42318' },
  retry: { color: '#007AFF', fontWeight: '600' },
});
