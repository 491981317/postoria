import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { CardFace } from '@/components/CardFace';
import { FieldList } from '@/components/FieldList';
import { Button } from '@/components/ui';
import { useCards } from '@/data/CardsContext';
import { showError } from '@/lib/confirm';
import { S } from '@/lib/strings';
import { sortedFields, type PublicCard } from '@/types/card';
import { C, S as SP, T } from '@/theme';

/** Preview of someone else's public card with a "Save to Wallet" action. */
export function FoundCard({ card }: { card: PublicCard }) {
  const { saveCard, myCards, saved } = useCards();
  const [busy, setBusy] = useState(false);
  const isOwn = myCards.some((c) => c.id === card.id);
  const isSaved = saved.some((s) => s.card.id === card.id);

  const save = async () => {
    setBusy(true);
    try {
      await saveCard(card.id);
      router.replace({ pathname: '/saved/[id]', params: { id: card.id } });
    } catch (e) {
      showError(e);
      setBusy(false);
    }
  };

  return (
    <View style={styles.wrap}>
      <CardFace card={card} />
      {isOwn ? (
        <>
          <Text style={styles.note}>{S.add.ownCard}</Text>
          <Button
            label={S.add.viewSaved}
            variant="secondary"
            onPress={() => router.replace({ pathname: '/card/[id]', params: { id: card.id } })}
          />
        </>
      ) : isSaved ? (
        <>
          <Text style={styles.note}>{S.add.alreadySaved}</Text>
          <Button
            label={S.add.viewSaved}
            variant="secondary"
            onPress={() => router.replace({ pathname: '/saved/[id]', params: { id: card.id } })}
          />
        </>
      ) : (
        <Button label={S.add.save} icon="add" busy={busy} onPress={save} />
      )}
      <FieldList fields={sortedFields(card)} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: SP.lg },
  note: { ...T.callout, textAlign: 'center', color: C.secondary },
});
