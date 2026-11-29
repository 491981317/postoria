import { Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { FieldList } from '@/components/FieldList';
import { useCards } from '@/data/CardsContext';
import { vCardUrl } from '@/lib/config';
import { confirmDestructive, showError } from '@/lib/confirm';
import { goBack } from '@/lib/nav';
import { S } from '@/lib/strings';
import { sortedFields, themeOf } from '@/types/card';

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
        <Text>{S.detail.notFound}</Text>
      </View>
    );
  }

  const { card } = saved;
  const theme = themeOf(card);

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
      <Stack.Screen options={{ title: card.title }} />

      <View style={[styles.hero, { backgroundColor: theme.background }]}>
        <Text style={[styles.heroTitle, { color: theme.foreground }]}>{card.title}</Text>
        <View style={[styles.stripe, { backgroundColor: theme.accent }]} />
      </View>

      <FieldList fields={sortedFields(card)} />

      {/* iOS opens the downloaded .vcf in the "Add Contact" sheet. */}
      <Pressable onPress={() => Linking.openURL(vCardUrl(card.id))} style={styles.primary}>
        <Text style={styles.primaryText}>{S.detail.addToContacts}</Text>
      </Pressable>

      <View style={styles.noteBox}>
        <Text style={styles.noteLabel}>{S.detail.note.toUpperCase()}</Text>
        <TextInput
          value={note}
          onChangeText={setNote}
          onBlur={saveNote}
          placeholder={S.detail.notePlaceholder}
          multiline
          maxLength={1000}
          style={styles.noteInput}
        />
      </View>

      <Pressable onPress={remove} style={styles.secondary}>
        <Text style={styles.destructive}>{S.detail.removeFromWallet}</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  container: { padding: 16, gap: 16, paddingBottom: 48 },
  hero: { borderRadius: 16, padding: 20, minHeight: 150 },
  heroTitle: { fontSize: 22, fontWeight: '700' },
  stripe: { position: 'absolute', left: 20, bottom: 20, width: 40, height: 4, borderRadius: 2 },
  primary: { backgroundColor: '#007AFF', borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  primaryText: { color: '#fff', fontSize: 17, fontWeight: '600' },
  noteBox: { backgroundColor: '#fff', borderRadius: 12, padding: 16, gap: 6 },
  noteLabel: { fontSize: 12, color: '#888' },
  noteInput: { fontSize: 16, minHeight: 60, textAlignVertical: 'top' },
  secondary: { backgroundColor: '#fff', borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  destructive: { color: '#D33', fontSize: 17 },
});
