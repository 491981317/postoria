import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

export function HeaderButton({
  label,
  onPress,
  bold,
  busy,
  disabled,
}: {
  label: string;
  onPress: () => void;
  bold?: boolean;
  busy?: boolean;
  disabled?: boolean;
}) {
  if (busy) return <ActivityIndicator style={styles.pad} />;
  return (
    <Pressable onPress={onPress} disabled={disabled} hitSlop={8} style={styles.pad}>
      <Text style={[styles.text, bold && styles.bold, disabled && styles.disabled]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pad: { paddingHorizontal: 8 },
  text: { color: '#007AFF', fontSize: 17 },
  bold: { fontWeight: '600' },
  disabled: { opacity: 0.4 },
});
