import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { displayValue, fieldHref } from '@/lib/format';
import { S } from '@/lib/strings';
import type { CardField } from '@/types/card';

export function FieldList({ fields }: { fields: CardField[] }) {
  const visible = fields.filter((f) => f.value.trim());
  if (visible.length === 0) return null;
  return (
    <View style={styles.list}>
      {visible.map((f, i) => {
        const href = fieldHref(f);
        return (
          <Pressable
            key={`${f.order}-${i}`}
            disabled={!href}
            onPress={() => href && Linking.openURL(href)}
            style={[styles.row, i === visible.length - 1 && { borderBottomWidth: 0 }]}
          >
            <Text style={styles.label}>{f.label || S.fieldTypes[f.type]}</Text>
            <Text style={[styles.value, href && styles.link]} selectable>
              {displayValue(f)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { backgroundColor: '#fff', borderRadius: 12, overflow: 'hidden' },
  row: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#ddd',
  },
  label: { fontSize: 12, color: '#888' },
  value: { fontSize: 16, marginTop: 2 },
  link: { color: '#007AFF' },
});
