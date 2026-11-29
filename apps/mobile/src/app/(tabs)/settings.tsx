import Constants from 'expo-constants';
import { useEffect, useState } from 'react';
import { Linking, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Row, Section } from '@/components/ui';
import { useAuth } from '@/data/AuthContext';
import { PRIVACY_URL, TERMS_URL, WEB_BASE_URL } from '@/lib/config';
import { confirmDestructive, showError } from '@/lib/confirm';
import { S } from '@/lib/strings';
import { supabase } from '@/lib/supabase';
import { C, S as SP, T } from '@/theme';

export default function SettingsScreen() {
  const { session, signOut, deleteAccount } = useAuth();
  const userId = session?.user.id;
  const [name, setName] = useState('');
  const [savedName, setSavedName] = useState('');
  const [deleting, setDeleting] = useState(false);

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

  const onDelete = async () => {
    if (!(await confirmDestructive(S.settings.deleteConfirm, S.settings.deleteAccount))) return;
    setDeleting(true);
    try {
      await deleteAccount();
    } catch (e) {
      showError(e);
      setDeleting(false);
    }
  };

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={[T.largeTitle, styles.title]}>{S.settings.title}</Text>

        <Section title={S.settings.account}>
          <Row
            icon="person-outline"
            label={S.settings.displayName}
            right={
              <TextInput
                value={name}
                onChangeText={setName}
                onBlur={saveName}
                onSubmitEditing={saveName}
                placeholder={S.settings.displayNamePlaceholder}
                placeholderTextColor={C.tertiary}
                textContentType="name"
                autoComplete="name"
                returnKeyType="done"
                style={styles.input}
              />
            }
          />
          <Row icon="mail-outline" label={S.settings.email} value={session?.user.email ?? '—'} last />
        </Section>

        <Section title={S.settings.sharing}>
          <Row icon="link-outline" label={S.settings.webAddress} value={WEB_BASE_URL.replace(/^https?:\/\//, '')} last />
        </Section>

        <Section title={S.settings.legal}>
          <Row
            icon="shield-checkmark-outline"
            label={S.settings.privacy}
            onPress={() => Linking.openURL(PRIVACY_URL)}
          />
          <Row
            icon="document-text-outline"
            label={S.settings.terms}
            onPress={() => Linking.openURL(TERMS_URL)}
            last
          />
        </Section>

        <Section title={S.settings.about}>
          <Row icon="information-circle-outline" label={S.settings.version} value={Constants.expoConfig?.version ?? '—'} last />
        </Section>

        <Section>
          <Row icon="log-out-outline" iconColor={C.secondary} label={S.settings.signOut} onPress={onSignOut} last />
        </Section>

        <Section footer={S.settings.deleteFooter}>
          <Row
            icon="trash-outline"
            label={deleting ? S.common.loading : S.settings.deleteAccount}
            onPress={deleting ? undefined : onDelete}
            destructive
            last
          />
        </Section>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  container: { padding: SP.lg, gap: SP.xl, paddingBottom: SP.xxl },
  title: { marginBottom: -SP.sm },
  input: { fontSize: 16, color: C.text, width: 150, textAlign: 'right', paddingVertical: 12 },
});
