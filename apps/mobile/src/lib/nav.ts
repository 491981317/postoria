import { router, type Href } from 'expo-router';

/** Go back if there is a screen to go back to (e.g. not after a deep link or reload); otherwise replace. */
export function goBack(fallback: Href = '/') {
  if (router.canGoBack()) router.back();
  else router.replace(fallback);
}
