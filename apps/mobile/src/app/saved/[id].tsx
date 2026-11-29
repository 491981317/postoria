import { Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { CardFace } from '@/components/CardFace';
import { FieldList } from '@/components/FieldList';
import { Button } from '@/components/ui';
import { useCards } from '@/data/CardsContext';
import { vCardUrl } from '@/lib/config';
import { confirmDestructive, showError } from '@/lib/confirm';
import { goBack } from '@/lib/nav';
import { S } from '@/lib/strings';
import { displayName, sortedFields } from '@/types/card';
import { C, R, S as SP, T } from '@/theme';

export default function SavedCardScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getSaved, updateSavedNote, removeSaved } = useCards();
  const saved = getSaved(id);
  const [note, setNote] = useState(saved?.note ?? '');

  useEffect(() => {
    setNote(saved?.note ?? '');
  }, [saved?.note]);

  if (!saved) {
    return (
      <View style={styles.center}>
        <Text style={T.callout}>{S.detail.notFound}</Text>
      </View>
    );
  }

  const { card } = saved;

  const saveNote = () => {
    if (note !== saved.note) updateSavedNote(card.id, note).catch(showError);
  };

  const remove = async () => {
    if (!(await confirmDestructive(S.detail.removeConfirm, S.detail.removeFromWallet))) return;
    try {
      await removeSaved(card.id);
      goBack();
    } catch (e) {
      showError(e);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: displayName(card) }} />

      <CardFace card={card} />

      {/* iOS opens the downloaded .vcf in the "Add Contact" sheet. */}
      <Button
        label={S.detail.addToContacts}
        icon="person-add-outline"
        onPress={() => Linking.openURL(vCardUrl(card.id)).catch(showError)}
      />

      <Text style={styles.sectionTitle}>{S.detail.details.toUpperCase()}</Text>
      <FieldList fields={sortedFields(card)} />

      <Text style={styles.sectionTitle}>{S.detail.note.toUpperCase()}</Text>
      <TextInput
        value={note}
        onChangeText={setNote}
        onBlur={saveNote}
        placeholder={S.detail.notePlaceholder}
        placeholderTextColor={C.tertiary}
        multiline
        maxLength={1000}
        style={styles.note}
      />

      <Button label={S.detail.removeFromWallet} icon="trash-outline" variant="destructive" onPress={remove} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: SP.xl },
  container: { padding: SP.lg, gap: SP.lg, paddingBottom: SP.xxl },
  sectionTitle: { ...T.sectionHeader, marginLeft: SP.lg, marginBottom: -SP.sm },
  note: {
    backgroundColor: C.surface,
    borderRadius: R.lg,
    padding: SP.lg,
    fontSize: 16,
    minHeight: 90,
    textAlignVertical: 'top',
    color: C.text,
  },
});
