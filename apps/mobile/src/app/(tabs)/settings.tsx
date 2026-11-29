import Constants from 'expo-constants';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { useAuth } from '@/data/AuthContext';
import { WEB_BASE_URL } from '@/lib/config';
import { confirmDestructive, showError } from '@/lib/confirm';
import { S } from '@/lib/strings';
import { supabase } from '@/lib/supabase';

export default function SettingsScreen() {
  const { session, signOut } = useAuth();
  const userId = session?.user.id;
  const [name, setName] = useState('');
  const [savedName, setSavedName] = useState('');

  useEffect(() => {
    if (!userId) return;
    supabase
      .from('profiles')
      .select('display_name')
      .eq('id', userId)
      .maybeSingle()
      .then(({ data }) => {
        const n = (data?.display_name as string | null) ?? '';
        setName(n);
        setSavedName(n);
      });
  }, [userId]);

  const saveName = async () => {
    const next = name.trim();
    if (!userId || next === savedName) return;
    const { error } = await supabase.from('profiles').update({ display_name: next || null }).eq('id', userId);
    if (error) showError(error);
    else setSavedName(next);
  };

  const onSignOut = async () => {
    if (!(await confirmDestructive(S.settings.signOutConfirm, S.settings.signOut))) return;
    signOut().catch(showError);
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Section title={S.settings.account}>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>{S.settings.displayName}</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            onBlur={saveName}
            onSubmitEditing={saveName}
            placeholder={S.settings.displayNamePlaceholder}
            textContentType="name"
            autoComplete="name"
            returnKeyType="done"
            style={styles.rowInput}
          />
        </View>
        <Row label={S.settings.email} value={session?.user.email ?? '-'} />
      </Section>
      <Section title={S.settings.sharing}>
        <Row label={S.settings.webAddress} value={WEB_BASE_URL.replace(/^https?:\/\//, '')} />
      </Section>
      <Section title={S.settings.about}>
        <Row label={S.settings.version} value={Constants.expoConfig?.version ?? '-'} />
      </Section>
      <Pressable onPress={onSignOut} style={styles.signOut}>
        <Text style={styles.signOutText}>{S.settings.signOut}</Text>
      </Pressable>
    </ScrollView>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title.toUpperCase()}</Text>
      <View style={styles.sectionBody}>{children}</View>
    </View>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 24 },
  section: { gap: 6 },
  sectionTitle: { fontSize: 13, color: '#888', marginLeft: 16 },
  sectionBody: { backgroundColor: '#fff', borderRadius: 12, overflow: 'hidden' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    minHeight: 48,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#ddd',
    gap: 12,
  },
  rowLabel: { fontSize: 16 },
  rowValue: { fontSize: 16, color: '#888', flexShrink: 1 },
  rowInput: { fontSize: 16, color: '#333', flex: 1, textAlign: 'right', paddingVertical: 12 },
  signOut: { backgroundColor: '#fff', borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  signOutText: { color: '#D33', fontSize: 17 },
});
