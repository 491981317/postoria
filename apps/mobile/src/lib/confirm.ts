import { Alert, Platform } from 'react-native';

import { S } from '@/lib/strings';

/** Destructive confirmation that also works on web (Alert buttons are a no-op there). */
export function confirmDestructive(message: string, actionLabel: string): Promise<boolean> {
  if (Platform.OS === 'web') {
    return Promise.resolve(typeof window !== 'undefined' && window.confirm(message));
  }
  return new Promise((resolve) => {
    Alert.alert(message, undefined, [
      { text: S.common.cancel, style: 'cancel', onPress: () => resolve(false) },
      { text: actionLabel, style: 'destructive', onPress: () => resolve(true) },
    ]);
  });
}

export function showError(error: unknown) {
  const message = error instanceof Error ? error.message : S.common.somethingWrong;
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined') window.alert(message);
    return;
  }
  Alert.alert(S.common.somethingWrong, message);
}
