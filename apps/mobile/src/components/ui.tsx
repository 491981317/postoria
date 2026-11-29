import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';

import { Icon, type IconName } from '@/components/Icon';
import { C, R, S, T } from '@/theme';

type Variant = 'primary' | 'secondary' | 'destructive' | 'dark';

const VARIANTS: Record<Variant, { bg: string; fg: string }> = {
  primary: { bg: C.tint, fg: '#FFFFFF' },
  secondary: { bg: C.surface, fg: C.tint },
  destructive: { bg: C.surface, fg: C.danger },
  dark: { bg: C.black, fg: '#FFFFFF' },
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  busy,
  disabled,
  style,
}: {
  label: string;
  onPress: () => void;
  variant?: Variant;
  icon?: IconName;
  busy?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
}) {
  const v = VARIANTS[variant];
  const off = busy || disabled;
  return (
    <Pressable
      onPress={onPress}
      disabled={off}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: v.bg, opacity: off ? 0.5 : pressed ? 0.85 : 1 },
        style,
      ]}
    >
      {busy ? (
        <ActivityIndicator color={v.fg} />
      ) : (
        <>
          {icon ? <Icon name={icon} size={19} color={v.fg} /> : null}
          <Text style={[styles.buttonText, { color: v.fg }]}>{label}</Text>
        </>
      )}
    </Pressable>
  );
}

export function Section({ title, children, footer }: { title?: string; children: ReactNode; footer?: string }) {
  return (
    <View style={styles.section}>
      {title ? <Text style={styles.sectionTitle}>{title.toUpperCase()}</Text> : null}
      <View style={styles.sectionBody}>{children}</View>
      {footer ? <Text style={styles.sectionFooter}>{footer}</Text> : null}
    </View>
  );
}

export function Row({
  icon,
  iconColor = C.tint,
  label,
  value,
  onPress,
  destructive,
  last,
  right,
}: {
  icon?: IconName;
  iconColor?: string;
  label: string;
  value?: string;
  onPress?: () => void;
  destructive?: boolean;
  last?: boolean;
  right?: ReactNode;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [styles.row, pressed && onPress ? { backgroundColor: '#F8FAFC' } : null]}
    >
      {icon ? (
        <View style={[styles.rowIcon, { backgroundColor: destructive ? C.dangerSoft : `${iconColor}1A` }]}>
          <Icon name={icon} size={17} color={destructive ? C.danger : iconColor} />
        </View>
      ) : null}
      <View style={[styles.rowContent, !last && styles.rowDivider]}>
        <Text style={[styles.rowLabel, destructive && { color: C.danger }]}>{label}</Text>
        {right ??
          (value !== undefined ? (
            <Text style={styles.rowValue} numberOfLines={1}>
              {value}
            </Text>
          ) : null)}
        {onPress && !destructive && !right ? <Icon name="chevron-forward" size={16} color={C.tertiary} /> : null}
      </View>
    </Pressable>
  );
}

export function Banner({ icon, text, tone = 'info' }: { icon: IconName; text: string; tone?: 'info' | 'warning' }) {
  const color = tone === 'warning' ? '#B45309' : C.tint;
  return (
    <View style={[styles.banner, { backgroundColor: tone === 'warning' ? '#FEF3C7' : C.tintSoft }]}>
      <Icon name={icon} size={18} color={color} />
      <Text style={[styles.bannerText, { color }]}>{text}</Text>
    </View>
  );
}

export function EmptyState({ icon, title, body }: { icon: IconName; title: string; body: string }) {
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}>
        <Icon name={icon} size={28} color={C.tint} />
      </View>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyBody}>{body}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 50,
    borderRadius: R.md,
    paddingHorizontal: S.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: S.sm,
  },
  buttonText: { fontSize: 17, fontWeight: '600' },
  section: { gap: 6 },
  sectionTitle: { ...T.sectionHeader, marginLeft: S.lg },
  sectionBody: { backgroundColor: C.surface, borderRadius: R.md, overflow: 'hidden' },
  sectionFooter: { ...T.footnote, marginHorizontal: S.lg },
  row: { flexDirection: 'row', alignItems: 'center', paddingLeft: S.lg, minHeight: 50 },
  rowIcon: { width: 30, height: 30, borderRadius: 8, alignItems: 'center', justifyContent: 'center', marginRight: S.md },
  rowContent: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: S.sm, paddingRight: S.lg, alignSelf: 'stretch' },
  rowDivider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.border },
  rowLabel: { ...T.body, flex: 1 },
  rowValue: { fontSize: 16, color: C.secondary, flexShrink: 1, textAlign: 'right' },
  banner: { flexDirection: 'row', alignItems: 'center', gap: S.sm, padding: S.md, borderRadius: R.md },
  bannerText: { flex: 1, fontSize: 14, fontWeight: '500' },
  empty: { alignItems: 'center', paddingVertical: S.xl, paddingHorizontal: S.xl, gap: S.sm },
  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: C.tintSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: S.xs,
  },
  emptyTitle: { ...T.headline, textAlign: 'center' },
  emptyBody: { ...T.callout, textAlign: 'center' },
});
