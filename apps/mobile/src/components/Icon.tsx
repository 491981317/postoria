import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';

import type { FieldType } from '@/types/card';

export type IconName = ComponentProps<typeof Ionicons>['name'];

export function Icon({ name, size = 20, color }: { name: IconName; size?: number; color: string }) {
  return <Ionicons name={name} size={size} color={color} />;
}

export const FIELD_ICONS: Record<FieldType, IconName> = {
  phone: 'call',
  email: 'mail',
  link: 'globe-outline',
  linkedin: 'logo-linkedin',
  instagram: 'logo-instagram',
  x: 'logo-x',
  company: 'business',
  job_title: 'briefcase',
  address: 'location',
  note: 'document-text',
  wechat: 'logo-wechat',
};
