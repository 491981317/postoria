import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { FIELD_ICONS, Icon } from '@/components/Icon';
import { displayValue, fieldHref } from '@/lib/format';
import { S } from '@/lib/strings';
import type { CardField } from '@/types/card';
import { C, R, S as SP, T } from '@/theme';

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
            accessibilityRole={href ? 'link' : undefined}
            style={({ pressed }) => [styles.row, pressed && href ? { backgroundColor: '#F8FAFC' } : null]}
          >
            <View style={styles.iconWrap}>
              <Icon name={FIELD_ICONS[f.type]} size={18} color={C.tint} />
            </View>
            <View style={[styles.text, i < visible.length - 1 && styles.divider]}>
              <Text style={styles.label}>{f.label || S.fieldTypes[f.type]}</Text>
              <Text style={[styles.value, href && styles.link]} selectable>
                {displayValue(f)}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { backgroundColor: C.surface, borderRadius: R.lg, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', paddingLeft: SP.lg },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: C.tintSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SP.md,
  },
  text: { flex: 1, paddingVertical: 11, paddingRight: SP.lg },
  divider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.border },
  label: T.caption,
  value: { fontSize: 16, color: C.text, marginTop: 1 },
  link: { color: C.tint },
});
