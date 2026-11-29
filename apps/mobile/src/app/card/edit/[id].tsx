import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { CardEditor } from '@/components/CardEditor';
import { useCards } from '@/data/CardsContext';
import { confirmDestructive } from '@/lib/confirm';
import { goBack } from '@/lib/nav';
import { S } from '@/lib/strings';
import { themeOf } from '@/types/card';

export default function EditCardScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getMyCard, updateCard, deleteCard } = useCards();
  const card = getMyCard(id);

  if (!card) {
    return (
      <View style={styles.center}>
        <Text>{S.detail.notFound}</Text>
      </View>
    );
  }

  return (
    <CardEditor
      // Re-initialise if fresher server data replaces the offline-cache copy.
      key={card.updated_at}
      title={S.editor.editTitle}
      cardId={card.id}
      initial={{
        title: card.title,
        is_public: card.is_public,
        theme: themeOf(card),
        fields: card.fields,
        photo_path: card.photo_path,
        logo_path: card.logo_path,
      }}
      onSave={async (input) => {
        await updateCard(card.id, input);
        goBack({ pathname: '/card/[id]', params: { id: card.id } });
      }}
      onDelete={async () => {
        if (!(await confirmDestructive(S.editor.deleteConfirm, S.editor.deleteCard))) return;
        await deleteCard(card.id);
        router.dismissTo('/');
      }}
    />
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
