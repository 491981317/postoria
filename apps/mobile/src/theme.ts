import { Platform, type ViewStyle } from 'react-native';

/** Design tokens. iOS-style light palette. */
export const C = {
  bg: '#F2F2F7',
  surface: '#FFFFFF',
  text: '#0F172A',
  secondary: '#64748B',
  tertiary: '#94A3B8',
  border: '#E2E8F0',
  tint: '#2563EB',
  tintSoft: '#DBEAFE',
  danger: '#DC2626',
  dangerSoft: '#FEE2E2',
  success: '#16A34A',
  black: '#000000',
} as const;

export const R = { sm: 8, md: 12, lg: 16, xl: 22, pill: 999 } as const;

export const S = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const T = {
  largeTitle: { fontSize: 34, fontWeight: '800' as const, letterSpacing: -0.5, color: C.text },
  title: { fontSize: 22, fontWeight: '700' as const, color: C.text },
  headline: { fontSize: 17, fontWeight: '600' as const, color: C.text },
  body: { fontSize: 17, color: C.text },
  callout: { fontSize: 15, color: C.secondary },
  footnote: { fontSize: 13, color: C.secondary },
  caption: { fontSize: 12, color: C.tertiary },
  sectionHeader: { fontSize: 13, fontWeight: '600' as const, color: C.secondary, letterSpacing: 0.4 },
};

export function shadow(level: 1 | 2 | 3 = 1): ViewStyle {
  const y = level * 3;
  return Platform.select<ViewStyle>({
    web: { boxShadow: `0 ${y}px ${level * 10}px rgba(15, 23, 42, ${0.06 + level * 0.04})` } as ViewStyle,
    default: {
      shadowColor: '#0F172A',
      shadowOpacity: 0.08 + level * 0.04,
      shadowRadius: level * 6,
      shadowOffset: { width: 0, height: y },
      elevation: level * 3,
    },
  })!;
}
