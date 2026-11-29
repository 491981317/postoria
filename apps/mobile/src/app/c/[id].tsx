import { Redirect, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';

import { FoundCard } from '@/components/FoundCard';
import { useCards } from '@/data/CardsContext';
import { S } from '@/lib/strings';
import { displayName, type PublicCard } from '@/types/card';
import { S as SP, T } from '@/theme';

/**
 * Opened via a Universal Link (https://<domain>/c/<id>) or the postoria:// scheme,
 * e.g. when the iPhone Camera scans a Postoria QR code and the app is installed.
 */
export default function OpenCardLink() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { lookupPublicCard, getMyCard, getSaved } = useCards();
  const [card, setCard] = useState<PublicCard | null | undefined>(undefined);
  const mine = getMyCard(id);
  const saved = getSaved(id);

  useEffect(() => {
    if (mine || saved) return;
    lookupPublicCard(id)
      .then(setCard)
      .catch(() => setCard(null));
  }, [id, mine, saved, lookupPublicCard]);

  if (mine) return <Redirect href={{ pathname: '/card/[id]', params: { id } }} />;
  if (saved) return <Redirect href={{ pathname: '/saved/[id]', params: { id } }} />;

  if (card === undefined) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    );
  }
  if (card === null) {
    return (
      <View style={styles.center}>
        <Text style={T.callout}>{S.add.notFound}</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Stack.Screen options={{ title: displayName(card) }} />
      <FoundCard card={card} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: SP.xl },
  container: { padding: SP.lg, paddingBottom: SP.xxl },
});
