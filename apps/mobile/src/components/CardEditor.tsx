import { Stack } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View, type KeyboardTypeOptions } from 'react-native';

import { DraggableList } from '@/components/DraggableList';
import { HeaderButton } from '@/components/HeaderButton';
import { showError } from '@/lib/confirm';
import { goBack } from '@/lib/nav';
import { S } from '@/lib/strings';
import { FIELD_TYPES, THEMES, type CardField, type CardInput, type CardTheme, type FieldType } from '@/types/card';

const ROW_HEIGHT = 84;

/** Each row gets a local key so React can track rows while dragging/deleting. */
type EditableField = CardField & { key: string };

let keySeq = 0;
const nextKey = () => `f${++keySeq}`;

const KEYBOARD: Partial<Record<FieldType, KeyboardTypeOptions>> = {
  phone: 'phone-pad',
  email: 'email-address',
  link: 'url',
  linkedin: 'url',
};

const NO_AUTOCAP: FieldType[] = ['email', 'link', 'linkedin', 'instagram', 'x', 'wechat'];

export function CardEditor({
  title: screenTitle,
  initial,
  cardId,
  onSave,
  onDelete,
}: {
  title: string;
  initial: CardInput;
  cardId?: string;
  onSave: (input: CardInput) => Promise<void>;
  onDelete?: () => Promise<void>;
}) {
  const [title, setTitle] = useState(initial.title);
  const [isPublic, setIsPublic] = useState(initial.is_public);
  const [theme, setTheme] = useState<CardTheme>(initial.theme);
  const [fields, setFields] = useState<EditableField[]>(() =>
    [...initial.fields].sort((a, b) => a.order - b.order).map((f) => ({ ...f, key: nextKey() })),
  );
  const [scrollEnabled, setScrollEnabled] = useState(true);
  const [busy, setBusy] = useState(false);

  const patchField = (key: string, patch: Partial<CardField>) =>
    setFields((prev) => prev.map((f) => (f.key === key ? { ...f, ...patch } : f)));

  const removeField = (key: string) => setFields((prev) => prev.filter((f) => f.key !== key));

  const addField = (type: FieldType) =>
    setFields((prev) => [...prev, { key: nextKey(), type, label: S.fieldTypes[type], value: '', order: prev.length }]);

  const reorder = useCallback((from: number, to: number) => {
    setFields((prev) => {
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  }, []);

  const save = async () => {
    if (!title.trim()) {
      showError(new Error(S.editor.nameRequired));
      return;
    }
    setBusy(true);
    try {
      await onSave({
        title: title.trim(),
        is_public: isPublic,
        theme,
        fields: fields
          .filter((f) => f.value.trim())
          .map(({ key: _key, ...f }, i) => ({ ...f, label: f.label.trim(), value: f.value.trim(), order: i })),
      });
    } catch (e) {
      showError(e);
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!onDelete) return;
    setBusy(true);
    try {
      await onDelete();
    } catch (e) {
      showError(e);
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container} scrollEnabled={scrollEnabled} keyboardShouldPersistTaps="handled">
      <Stack.Screen
        options={{
          title: screenTitle,
          headerLeft: () => <HeaderButton label={S.common.cancel} onPress={() => goBack()} disabled={busy} />,
          headerRight: () => <HeaderButton label={S.common.save} bold busy={busy} onPress={save} />,
        }}
      />

      <View style={styles.box}>
        <Text style={styles.label}>{S.editor.cardName}</Text>
        <TextInput
          value={title}
          onChangeText={setTitle}
          style={styles.input}
          placeholder={S.editor.cardNamePlaceholder}
          autoCapitalize="words"
        />
        <View style={styles.switchRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.switchLabel}>{S.editor.public}</Text>
            <Text style={styles.hint}>{S.editor.publicHint}</Text>
          </View>
          <Switch value={isPublic} onValueChange={setIsPublic} />
        </View>
        <Text style={styles.label}>{S.editor.color}</Text>
        <View style={styles.swatches}>
          {THEMES.map((t) => {
            const selected = t.background === theme.background;
            return (
              <Pressable
                key={t.background}
                onPress={() => setTheme(t)}
                accessibilityLabel={t.background}
                accessibilityState={{ selected }}
                style={[styles.swatch, { backgroundColor: t.background }, selected && styles.swatchSelected]}
              />
            );
          })}
        </View>
        {cardId ? <Text style={styles.hint}>{S.editor.idNote(cardId)}</Text> : null}
      </View>

      <Text style={styles.sectionTitle}>
        {S.editor.fields.toUpperCase()} · {S.editor.dragHint}
      </Text>
      <DraggableList
        items={fields}
        keyExtractor={(f) => f.key}
        rowHeight={ROW_HEIGHT}
        onReorder={reorder}
        onDragActiveChange={(active) => setScrollEnabled(!active)}
        renderItem={(f, _index, handle) => (
          <View style={styles.fieldRow}>
            {handle}
            <View style={styles.fieldInputs}>
              <View style={styles.fieldTop}>
                <Text style={styles.typeBadge}>{S.fieldTypes[f.type]}</Text>
                <TextInput
                  value={f.label}
                  onChangeText={(label) => patchField(f.key, { label })}
                  style={styles.labelInput}
                  placeholder={S.editor.labelPlaceholder}
                />
              </View>
              <TextInput
                value={f.value}
                onChangeText={(value) => patchField(f.key, { value })}
                style={styles.valueInput}
                placeholder={S.fieldPlaceholders[f.type]}
                autoCapitalize={NO_AUTOCAP.includes(f.type) ? 'none' : 'sentences'}
                autoCorrect={!NO_AUTOCAP.includes(f.type)}
                keyboardType={KEYBOARD[f.type] ?? 'default'}
              />
            </View>
            <Pressable onPress={() => removeField(f.key)} hitSlop={8} accessibilityLabel={`Remove ${f.label}`}>
              <Text style={styles.remove}>✕</Text>
            </Pressable>
          </View>
        )}
      />

      <Text style={styles.sectionTitle}>{S.editor.addField.toUpperCase()}</Text>
      <View style={styles.chips}>
        {FIELD_TYPES.map((t) => (
          <Pressable key={t} onPress={() => addField(t)} style={styles.chip}>
            <Text style={styles.chipText}>+ {S.fieldTypes[t]}</Text>
          </Pressable>
        ))}
      </View>

      {onDelete ? (
        <Pressable onPress={remove} disabled={busy} style={styles.delete}>
          <Text style={styles.deleteText}>{S.editor.deleteCard}</Text>
        </Pressable>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12, paddingBottom: 48 },
  box: { backgroundColor: '#fff', borderRadius: 12, padding: 16, gap: 8 },
  label: { fontSize: 12, color: '#888', marginTop: 4 },
  input: { fontSize: 17, paddingVertical: 6, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#ccc' },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 8 },
  switchLabel: { fontSize: 16 },
  hint: { fontSize: 12, color: '#999' },
  swatches: { flexDirection: 'row', gap: 12, paddingVertical: 4 },
  swatch: { width: 32, height: 32, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(0,0,0,0.1)' },
  swatchSelected: { borderWidth: 3, borderColor: '#007AFF' },
  sectionTitle: { fontSize: 13, color: '#888', marginLeft: 4, marginTop: 8 },
  fieldRow: {
    flex: 1,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingRight: 12,
    gap: 8,
  },
  fieldInputs: { flex: 1, gap: 4 },
  fieldTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  typeBadge: {
    fontSize: 11,
    color: '#555',
    backgroundColor: '#eee',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    overflow: 'hidden',
  },
  labelInput: { flex: 1, fontSize: 13, color: '#666', paddingVertical: 2 },
  valueInput: { fontSize: 16, paddingVertical: 4 },
  remove: { fontSize: 16, color: '#d33' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { backgroundColor: '#fff', borderRadius: 16, paddingHorizontal: 12, paddingVertical: 8 },
  chipText: { color: '#007AFF' },
  delete: { backgroundColor: '#fff', borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginTop: 16 },
  deleteText: { color: '#D33', fontSize: 17 },
});
