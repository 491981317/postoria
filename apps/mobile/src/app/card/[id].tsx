import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Linking, Platform, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';

import { CardFace } from '@/components/CardFace';
import { FieldList } from '@/components/FieldList';
import { HeaderButton } from '@/components/HeaderButton';
import { Icon } from '@/components/Icon';
import { Button } from '@/components/ui';
import { useCards } from '@/data/CardsContext';
import { publicCardUrl, walletPassUrl } from '@/lib/config';
import { showError } from '@/lib/confirm';
import { S } from '@/lib/strings';
import { displayName, sortedFields, themeOf } from '@/types/card';
import { C, R, S as SP, T, shadow } from '@/theme';

export default function MyCardScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getMyCard } = useCards();
  const card = getMyCard(id);

  if (!card) {
    return (
      <View style={styles.center}>
        <Text style={T.callout}>{S.detail.notFound}</Text>
      </View>
    );
  }

  const theme = themeOf(card);
  const url = publicCardUrl(card.id);
  const share = async () => {
    // Browsers without the Web Share API (most desktops): copy the link instead.
    if (Platform.OS === 'web' && typeof navigator !== 'undefined' && !navigator.share) {
      try {
        await navigator.clipboard.writeText(url);
        window.alert(S.detail.linkCopied);
      } catch (e) {
        showError(e);
      }
      return;
    }
    Share.share({ message: S.detail.shareMessage(displayName(card), url), url }).catch(showError);
  };
  // Apple Wallet passes only open on Apple devices.
  const walletSupported =
    Platform.OS === 'ios' ||
    (Platform.OS === 'web' && typeof navigator !== 'undefined' && /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent));

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Stack.Screen
        options={{
          title: displayName(card),
          headerRight: () => (
            <HeaderButton
              label={S.common.edit}
              onPress={() => router.push({ pathname: '/card/edit/[id]', params: { id: card.id } })}
            />
          ),
        }}
      />

      <CardFace card={card} />

      {card.is_public ? (
        <View style={[styles.qrCard, shadow(1)]}>
          <View style={[styles.qrFrame, { borderColor: theme.background }]}>
            <QRCode value={url} size={196} color="#0F172A" backgroundColor="#FFFFFF" />
          </View>
          <Text style={styles.scanHint}>{S.detail.scanHint}</Text>
          <Text style={styles.url} selectable numberOfLines={1}>
            {url.replace(/^https?:\/\//, '')}
          </Text>
          <View style={styles.actions}>
            <Button label={S.detail.share} icon="share-outline" onPress={share} style={styles.action} />
            {/* Replace with Apple's official "Add to Apple Wallet" badge artwork before App Store review. */}
            {walletSupported ? (
            <Button
              label={S.detail.addToWallet}
              icon="wallet-outline"
              variant="dark"
              onPress={() => Linking.openURL(walletPassUrl(card.id)).catch(showError)}
              style={styles.action}
            />
            ) : null}
          </View>
        </View>
      ) : (
        <View style={styles.privateBox}>
          <Icon name="lock-closed-outline" size={18} color={C.secondary} />
          <Text style={styles.privateText}>{S.detail.privateNoQr}</Text>
        </View>
      )}

      <Text style={styles.sectionTitle}>{S.detail.details.toUpperCase()}</Text>
      <FieldList fields={sortedFields(card)} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: SP.xl },
  container: { padding: SP.lg, gap: SP.lg, paddingBottom: SP.xxl },
  qrCard: { backgroundColor: C.surface, borderRadius: R.lg, padding: SP.xl, alignItems: 'center', gap: SP.sm },
  qrFrame: { padding: SP.md, borderRadius: R.lg, borderWidth: 3, backgroundColor: '#FFFFFF' },
  scanHint: { ...T.headline, marginTop: SP.sm },
  url: T.footnote,
  actions: { alignSelf: 'stretch', gap: SP.sm, marginTop: SP.sm },
  action: { alignSelf: 'stretch' },
  privateBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SP.sm,
    backgroundColor: C.surface,
    borderRadius: R.lg,
    padding: SP.lg,
  },
  privateText: { ...T.callout, flex: 1 },
  sectionTitle: { ...T.sectionHeader, marginLeft: SP.lg, marginBottom: -SP.sm },
});
