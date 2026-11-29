import { router } from 'expo-router';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CardStack } from '@/components/CardStack';
import { Icon, type IconName } from '@/components/Icon';
import { Banner, Button, EmptyState } from '@/components/ui';
import { useCards } from '@/data/CardsContext';
import { S } from '@/lib/strings';
import { C, R, S as SP, T, shadow } from '@/theme';

export default function WalletScreen() {
  const { myCards, saved, loading, offline, error, refresh } = useCards();

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />}
      >
        <View style={styles.header}>
          <Text style={T.largeTitle}>{S.wallet.title}</Text>
          <View style={styles.headerActions}>
            <RoundButton icon="scan" label={S.wallet.scan} onPress={() => router.push('/add')} />
            <RoundButton icon="add" label={S.wallet.newCard} onPress={() => router.push('/card/new')} primary />
          </View>
        </View>

        {offline ? <Banner icon="cloud-offline-outline" tone="warning" text={S.wallet.offline} /> : null}
        {error ? (
          <Pressable onPress={refresh}>
            <Banner icon="alert-circle-outline" tone="warning" text={`${error} · ${S.common.retry}`} />
          </Pressable>
        ) : null}

        <Text style={styles.section}>{S.wallet.myCards}</Text>
        {myCards.length ? (
          <CardStack cards={myCards} onPress={(id) => router.push({ pathname: '/card/[id]', params: { id } })} />
        ) : !loading ? (
          <View style={styles.emptyCard}>
            <EmptyState icon="person-circle-outline" title={S.wallet.noMyCardsTitle} body={S.wallet.noMyCards} />
            <Button label={S.wallet.newCard} icon="add" onPress={() => router.push('/card/new')} />
          </View>
        ) : null}

        <Text style={[styles.section, { marginTop: SP.xxl }]}>{S.wallet.saved}</Text>
        {saved.length ? (
          <CardStack
            cards={saved.map((s) => s.card)}
            onPress={(id) => router.push({ pathname: '/saved/[id]', params: { id } })}
          />
        ) : !loading ? (
          <View style={styles.emptyCard}>
            <EmptyState icon="qr-code-outline" title={S.wallet.noSavedTitle} body={S.wallet.noSaved} />
            <Button label={S.wallet.scan} icon="scan" variant="secondary" onPress={() => router.push('/add')} />
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

function RoundButton({
  icon,
  label,
  onPress,
  primary,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  primary?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      style={({ pressed }) => [
        styles.round,
        primary ? { backgroundColor: C.tint } : { backgroundColor: C.surface, ...shadow(1) },
        pressed && { opacity: 0.8 },
      ]}
    >
      <Icon name={icon} size={22} color={primary ? '#FFFFFF' : C.tint} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  container: { padding: SP.lg, paddingBottom: SP.xxl, gap: SP.md },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: SP.sm },
  headerActions: { flexDirection: 'row', gap: SP.sm },
  round: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  section: { ...T.title, marginTop: SP.sm },
  emptyCard: { backgroundColor: C.surface, borderRadius: R.lg, padding: SP.lg, gap: SP.sm },
});
