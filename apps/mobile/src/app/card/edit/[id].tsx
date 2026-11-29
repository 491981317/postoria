import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';

import { DraggableList } from '@/components/DraggableList';
import { useCards } from '@/data/CardsContext';
import { FIELD_TYPE_LABELS, FIELD_TYPES, type Card, type CardField, type FieldType } from '@/types/card';

const ROW_HEIGHT = 84;

/** 编辑态字段带一个本地 key，保证拖动/删除时 React 能正确识别每一行 */
type EditableField = CardField & { key: string };

let keySeq = 0;
const nextKey = () => `f${++keySeq}`;

export default function CardEditScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getCard } = useCards();
  const card = getCard(id);

  if (!card) {
    return (
      <View style={styles.center}>
        <Text>名片不存在</Text>
      </View>
    );
  }
  return <Editor card={card} />;
}

function Editor({ card }: { card: Card }) {
  const { updateCard } = useCards();
  const [title, setTitle] = useState(card.title);
  const [isPublic, setIsPublic] = useState(card.is_public);
  const [fields, setFields] = useState<EditableField[]>(() =>
    [...card.fields].sort((a, b) => a.order - b.order).map((f) => ({ ...f, key: nextKey() })),
  );
  const [scrollEnabled, setScrollEnabled] = useState(true);

  const patchField = (key: string, patch: Partial<CardField>) =>
    setFields((prev) => prev.map((f) => (f.key === key ? { ...f, ...patch } : f)));

  const removeField = (key: string) => setFields((prev) => prev.filter((f) => f.key !== key));

  const addField = (type: FieldType) =>
    setFields((prev) => [
      ...prev,
      { key: nextKey(), type, label: FIELD_TYPE_LABELS[type], value: '', order: prev.length },
    ]);

  const reorder = useCallback((from: number, to: number) => {
    setFields((prev) => {
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  }, []);

  const save = () => {
    updateCard(card.id, {
      title: title.trim() || card.title,
      is_public: isPublic,
      fields: fields.map(({ key: _key, ...f }, i) => ({ ...f, order: i })),
    });
    router.back();
  };

  return (
    <ScrollView contentContainerStyle={styles.container} scrollEnabled={scrollEnabled} keyboardShouldPersistTaps="handled">
      <Stack.Screen
        options={{
          headerLeft: () => (
            <Pressable onPress={() => router.back()}>
              <Text style={styles.headerButton}>取消</Text>
            </Pressable>
          ),
          headerRight: () => (
            <Pressable onPress={save}>
              <Text style={[styles.headerButton, { fontWeight: '600' }]}>保存</Text>
            </Pressable>
          ),
        }}
      />

      <View style={styles.box}>
        <Text style={styles.label}>名片标题</Text>
        <TextInput value={title} onChangeText={setTitle} style={styles.input} placeholder="例如：张三 · 产品经理" />
        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>公开（可通过链接/二维码访问）</Text>
          <Switch value={isPublic} onValueChange={setIsPublic} />
        </View>
        <Text style={styles.idHint}>名片 ID：{card.id}（创建后不可修改）</Text>
      </View>

      <Text style={styles.sectionTitle}>字段（按住 ≡ 拖动排序）</Text>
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
                <Text style={styles.typeBadge}>{FIELD_TYPE_LABELS[f.type]}</Text>
                <TextInput
                  value={f.label}
                  onChangeText={(label) => patchField(f.key, { label })}
                  style={styles.labelInput}
                  placeholder="标签"
                />
              </View>
              <TextInput
                value={f.value}
                onChangeText={(value) => patchField(f.key, { value })}
                style={styles.valueInput}
                placeholder="内容"
                autoCapitalize="none"
                keyboardType={f.type === 'phone' ? 'phone-pad' : f.type === 'email' ? 'email-address' : 'default'}
              />
            </View>
            <Pressable onPress={() => removeField(f.key)} hitSlop={8} accessibilityLabel="删除字段">
              <Text style={styles.remove}>✕</Text>
            </Pressable>
          </View>
        )}
      />

      <Text style={styles.sectionTitle}>添加字段</Text>
      <View style={styles.chips}>
        {FIELD_TYPES.map((t) => (
          <Pressable key={t} onPress={() => addField(t)} style={styles.chip}>
            <Text style={styles.chipText}>+ {FIELD_TYPE_LABELS[t]}</Text>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  container: { padding: 16, gap: 12, paddingBottom: 48 },
  headerButton: { color: '#007AFF', fontSize: 17, paddingHorizontal: 8 },
  box: { backgroundColor: '#fff', borderRadius: 12, padding: 16, gap: 8 },
  label: { fontSize: 12, color: '#888' },
  input: { fontSize: 17, paddingVertical: 6, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#ccc' },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 },
  switchLabel: { fontSize: 15, flex: 1 },
  idHint: { fontSize: 12, color: '#aaa' },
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
});
