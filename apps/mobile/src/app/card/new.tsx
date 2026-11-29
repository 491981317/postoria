import { router } from 'expo-router';

import { CardEditor } from '@/components/CardEditor';
import { useCards } from '@/data/CardsContext';
import { S } from '@/lib/strings';
import { DEFAULT_THEME } from '@/types/card';

export default function NewCardScreen() {
  const { createCard } = useCards();
  return (
    <CardEditor
      title={S.editor.newTitle}
      initial={{
        title: '',
        is_public: true,
        theme: DEFAULT_THEME,
        photo_path: null,
        logo_path: null,
        fields: [
          { type: 'job_title', label: S.fieldTypes.job_title, value: '', order: 0 },
          { type: 'company', label: S.fieldTypes.company, value: '', order: 1 },
          { type: 'phone', label: 'Mobile', value: '', order: 2 },
          { type: 'email', label: 'Work', value: '', order: 3 },
          { type: 'linkedin', label: S.fieldTypes.linkedin, value: '', order: 4 },
        ],
      }}
      onSave={async (input) => {
        const card = await createCard(input);
        router.replace({ pathname: '/card/[id]', params: { id: card.id } });
      }}
    />
  );
}
