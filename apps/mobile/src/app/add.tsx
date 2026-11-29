import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { FieldList } from '@/components/FieldList';
import { HeaderButton } from '@/components/HeaderButton';
import { useCards } from '@/data/CardsContext';
import { parseCardId } from '@/lib/format';
import { goBack } from '@/lib/nav';
import { S } from '@/lib/strings';
import { sortedFields, themeOf, type PublicCard } from '@/types/card';

export default function AddCardScreen() {
  const { lookupPublicCard, saveCard, myCards, saved } = useCards();
  const [input, setInput] = useState('');
  const [found, setFound] = useState<PublicCard | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const lookUp = async () => {
    setFound(null);
    setMessage(null);
    const id = parseCardId(input);
    if (!id) {
      setMessage(S.add.invalid);
      return;
    }
    if (myCards.some((c) => c.id === id)) {
      setMessage(S.add.ownCard);
      return;
    }
    if (saved.some((s) => s.card.id === id)) {
      setMessage(S.add.alreadySaved);
      return;
    }
    setBusy(true);
    try {
      const card = await lookupPublicCard(id);
      if (card) setFound(card);
      else setMessage(S.add.notFound);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : S.common.somethingWrong);
    } finally {
      setBusy(false);
    }
  };

  const save = async () => {
    if (!found) return;
    setBusy(true);
    try {
      await saveCard(found.id);
      router.replace({ pathname: '/saved/[id]', params: { id: found.id } });
    } catch (e) {
      setMessage(e instanceof Error ? e.message : S.common.somethingWrong);
      setBusy(false);
    }
  };

  const theme = found ? themeOf(found) : null;

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerLeft: () => <HeaderButton label={S.common.cancel} onPress={() => goBack()} /> }} />
      <Text style={styles.hint}>{S.add.hint}</Text>
      <TextInput
        value={input}
        onChangeText={(v) => {
          setInput(v);
          setFound(null);
          setMessage(null);
        }}
        placeholder={S.add.placeholder}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="url"
        returnKeyType="search"
        onSubmitEditing={lookUp}
        style={styles.input}
      />
      {!found && (
        <Pressable onPress={lookUp} disabled={busy || !input.trim()} style={[styles.button, (busy || !input.trim()) && styles.off]}>
          {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>{S.add.lookUp}</Text>}
        </Pressable>
      )}
      {message ? <Text style={styles.message}>{message}</Text> : null}

      {found && theme ? (
        <>
          <View style={[styles.preview, { backgroundColor: theme.background }]}>
            <Text style={[styles.previewTitle, { color: theme.foreground }]}>{found.title}</Text>
          </View>
          <FieldList fields={sortedFields(found)} />
          <Pressable onPress={save} disabled={busy} style={[styles.button, busy && styles.off]}>
            {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>{S.add.save}</Text>}
          </Pressable>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
  hint: { fontSize: 15, color: '#555' },
  input: { backgroundColor: '#fff', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14, fontSize: 16 },
  button: { backgroundColor: '#007AFF', borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  off: { opacity: 0.5 },
  buttonText: { color: '#fff', fontSize: 17, fontWeight: '600' },
  message: { color: '#B42318', textAlign: 'center' },
  preview: { borderRadius: 16, padding: 20, minHeight: 100 },
  previewTitle: { fontSize: 20, fontWeight: '700' },
});
