import { CameraView, useCameraPermissions } from 'expo-camera';
import { Stack, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { FoundCard } from '@/components/FoundCard';
import { HeaderButton } from '@/components/HeaderButton';
import { Icon } from '@/components/Icon';
import { Button } from '@/components/ui';
import { useCards } from '@/data/CardsContext';
import { parseCardId } from '@/lib/format';
import { goBack } from '@/lib/nav';
import { S } from '@/lib/strings';
import type { PublicCard } from '@/types/card';
import { C, R, S as SP, T } from '@/theme';

type Mode = 'scan' | 'paste';

export default function AddCardScreen() {
  const { lookupPublicCard } = useCards();
  const [mode, setMode] = useState<Mode>('scan');
  const [input, setInput] = useState('');
  const [found, setFound] = useState<PublicCard | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [focused, setFocused] = useState(true);
  const handling = useRef(false);

  // In a browser without a camera (most desktops), start on Paste Link.
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    CameraView.isAvailableAsync()
      .then((ok) => {
        if (!ok) setMode('paste');
      })
      .catch(() => setMode('paste'));
  }, []);

  // Only one camera preview may run at a time: stop it when this screen loses focus.
  useFocusEffect(
    useCallback(() => {
      setFocused(true);
      return () => setFocused(false);
    }, []),
  );

  const lookUp = async (raw: string) => {
    setFound(null);
    setMessage(null);
    const id = parseCardId(raw);
    if (!id) {
      setMessage(S.add.invalid);
      return;
    }
    setBusy(true);
    try {
      const card = await lookupPublicCard(id);
      if (card) setFound(card);
      else setMessage(S.add.notFound);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : S.common.somethingWrong);
    } finally {
      setBusy(false);
    }
  };

  const onScanned = async ({ data }: { data: string }) => {
    if (handling.current || found) return;
    handling.current = true;
    await lookUp(data);
    // Allow another scan after a short pause if this one wasn't a card.
    setTimeout(() => {
      handling.current = false;
    }, 1500);
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ headerLeft: () => <HeaderButton label={S.common.cancel} onPress={() => goBack()} /> }} />

      {!found ? (
        <View style={styles.segment}>
          {(['scan', 'paste'] as const).map((m) => (
            <Pressable
              key={m}
              onPress={() => {
                setMode(m);
                setMessage(null);
              }}
              style={[styles.segmentItem, mode === m && styles.segmentActive]}
              accessibilityRole="tab"
              accessibilityState={{ selected: mode === m }}
            >
              <Text style={[styles.segmentText, mode === m && styles.segmentTextActive]}>
                {m === 'scan' ? S.add.scanTab : S.add.pasteTab}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : null}

      {found ? (
        <FoundCard card={found} />
      ) : mode === 'scan' ? (
        <Scanner active={focused && !busy} onScanned={onScanned} />
      ) : (
        <View style={styles.paste}>
          <Text style={T.callout}>{S.add.hint}</Text>
          <TextInput
            value={input}
            onChangeText={(v) => {
              setInput(v);
              setMessage(null);
            }}
            placeholder={S.add.placeholder}
            placeholderTextColor={C.tertiary}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            returnKeyType="search"
            onSubmitEditing={() => lookUp(input)}
            style={styles.input}
          />
          <Button label={S.add.lookUp} icon="search" onPress={() => lookUp(input)} busy={busy} disabled={!input.trim()} />
        </View>
      )}

      {busy && mode === 'scan' ? <ActivityIndicator /> : null}
      {message ? <Text style={styles.message}>{message}</Text> : null}
    </ScrollView>
  );
}

function Scanner({ active, onScanned }: { active: boolean; onScanned: (r: { data: string }) => void }) {
  const [permission, requestPermission] = useCameraPermissions();
  const [failed, setFailed] = useState(false);

  if (failed) {
    return <Placeholder icon="camera-outline" text={S.add.cameraUnavailable} />;
  }

  if (!permission) return <View style={styles.camera} />;
  if (!permission.granted) {
    return (
      <View style={styles.permission}>
        <Placeholder icon="camera-outline" text={S.add.cameraPermission} />
        <Button label={S.add.allowCamera} onPress={requestPermission} />
      </View>
    );
  }

  return (
    <View>
      <View style={styles.camera}>
        {active ? (
          <CameraView
            style={StyleSheet.absoluteFill}
            facing="back"
            barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
            onBarcodeScanned={onScanned}
            onMountError={() => setFailed(true)}
          />
        ) : null}
        <View style={styles.reticle} pointerEvents="none" />
      </View>
      <Text style={[T.callout, styles.scanHint]}>{S.add.scanHint}</Text>
    </View>
  );
}

function Placeholder({ icon, text }: { icon: 'camera-outline'; text: string }) {
  return (
    <View style={[styles.camera, styles.placeholder]}>
      <Icon name={icon} size={36} color={C.tertiary} />
      <Text style={[T.callout, { textAlign: 'center' }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: SP.lg, gap: SP.lg, paddingBottom: SP.xxl },
  segment: { flexDirection: 'row', backgroundColor: '#E2E8F0', borderRadius: R.md, padding: 3 },
  segmentItem: { flex: 1, paddingVertical: 9, borderRadius: 10, alignItems: 'center' },
  segmentActive: { backgroundColor: C.surface },
  segmentText: { fontSize: 15, fontWeight: '500', color: C.secondary },
  segmentTextActive: { color: C.text, fontWeight: '600' },
  camera: { aspectRatio: 1, borderRadius: R.xl, overflow: 'hidden', backgroundColor: '#0B1220' },
  reticle: {
    position: 'absolute',
    top: '20%',
    left: '20%',
    right: '20%',
    bottom: '20%',
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.9)',
    borderRadius: R.lg,
  },
  scanHint: { textAlign: 'center', marginTop: SP.md },
  placeholder: { alignItems: 'center', justifyContent: 'center', gap: SP.md, padding: SP.xl, backgroundColor: C.surface },
  permission: { gap: SP.md },
  paste: { gap: SP.md },
  input: {
    backgroundColor: C.surface,
    borderRadius: R.md,
    paddingHorizontal: SP.lg,
    paddingVertical: 14,
    fontSize: 16,
    color: C.text,
  },
  message: { color: C.danger, textAlign: 'center' },
});
