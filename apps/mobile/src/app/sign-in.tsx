import * as AppleAuthentication from 'expo-apple-authentication';
import { useEffect, useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CardFace } from '@/components/CardFace';
import { Button } from '@/components/ui';
import { useAuth } from '@/data/AuthContext';
import { PRIVACY_URL, TERMS_URL } from '@/lib/config';
import { isEmail } from '@/lib/format';
import { S } from '@/lib/strings';
import type { PublicCard } from '@/types/card';
import { C, R, S as SP, T } from '@/theme';

const sample = (title: string, role: string, company: string, theme: PublicCard['theme']): PublicCard => ({
  id: title,
  title,
  theme,
  photo_path: null,
  logo_path: null,
  schema_version: 1,
  updated_at: '',
  fields: [
    { type: 'job_title', label: '', value: role, order: 0 },
    { type: 'company', label: '', value: company, order: 1 },
  ],
});

const SAMPLES = [
  sample('Jordan Lee', 'Design Lead', 'Northwind', { background: '#7A2E4F', foreground: '#FFFFFF', accent: '#FFD1E3' }),
  sample('Sam Rivera', 'Engineer', 'Contoso', { background: '#2E7D5B', foreground: '#FFFFFF', accent: '#C8F7DC' }),
  sample('Alex Morgan', 'Product Manager', 'Acme Inc.', { background: '#2563EB', foreground: '#FFFFFF', accent: '#FDE68A' }),
];

export default function SignInScreen() {
  const { sendCode, verifyCode, signInWithApple, appleAvailable } = useAuth();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Collapse the illustration while the keyboard is up so the form (and the code field) stays visible.
  const [keyboardUp, setKeyboardUp] = useState(false);

  useEffect(() => {
    const show = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow', () => setKeyboardUp(true));
    const hide = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide', () => setKeyboardUp(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
    } catch (e) {
      setError(e instanceof Error ? e.message : S.common.somethingWrong);
    } finally {
      setBusy(false);
    }
  };

  const onSend = () => {
    if (!isEmail(email)) {
      setError(S.signIn.invalidEmail);
      return;
    }
    run(async () => {
      await sendCode(email);
      setStep('code');
    });
  };

  // On success the auth listener updates the session and the router leaves this screen.
  const onVerify = () => run(() => verifyCode(email, code));

  return (
    <View style={styles.root}>
      <SafeAreaView edges={['top']} style={[styles.hero, keyboardUp && styles.heroCompact]}>
        {!keyboardUp ? (
        <View style={styles.stack} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {SAMPLES.map((card, i) => (
            <CardFace
              key={card.id}
              card={card}
              compact
              style={{
                ...styles.sample,
                top: i * 34,
                transform: [{ rotate: `${[-7, 5, -2][i]}deg` }, { translateX: [-18, 22, 0][i] }],
              }}
            />
          ))}
        </View>
        ) : null}
        <Text style={styles.brand}>{S.signIn.title}</Text>
        {!keyboardUp ? <Text style={styles.tagline}>{S.signIn.tagline}</Text> : null}
      </SafeAreaView>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.sheetWrap}>
        <ScrollView contentContainerStyle={styles.sheet} keyboardShouldPersistTaps="handled" bounces={false}>
          {step === 'email' ? (
            <>
              <Text style={styles.subtitle}>{S.signIn.subtitle}</Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder={S.signIn.emailPlaceholder}
                placeholderTextColor={C.tertiary}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                textContentType="emailAddress"
                returnKeyType="next"
                onSubmitEditing={onSend}
                style={styles.input}
                accessibilityLabel="Email"
              />
              <Button label={S.signIn.sendCode} icon="mail" onPress={onSend} busy={busy} />
              {appleAvailable ? (
                <>
                  <View style={styles.orRow}>
                    <View style={styles.orLine} />
                    <Text style={styles.orText}>{S.signIn.or}</Text>
                    <View style={styles.orLine} />
                  </View>
                  <AppleAuthentication.AppleAuthenticationButton
                    buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
                    buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.BLACK}
                    cornerRadius={R.md}
                    style={styles.apple}
                    onPress={() => run(signInWithApple)}
                  />
                </>
              ) : null}
            </>
          ) : (
            <>
              <Text style={styles.codeTitle}>{S.signIn.codeTitle}</Text>
              <Text style={styles.subtitle}>{S.signIn.codeSentTo(email.trim())}</Text>
              <TextInput
                value={code}
                onChangeText={(v) => setCode(v.replace(/\D/g, '').slice(0, 8))}
                placeholder={S.signIn.codePlaceholder}
                placeholderTextColor={C.border}
                keyboardType="number-pad"
                autoComplete="one-time-code"
                textContentType="oneTimeCode"
                onSubmitEditing={onVerify}
                autoFocus
                style={[styles.input, styles.codeInput]}
                accessibilityLabel="Verification code"
              />
              <Button label={S.signIn.verify} onPress={onVerify} busy={busy} disabled={code.length < 6} />
              <View style={styles.links}>
                <Pressable onPress={() => run(() => sendCode(email))} disabled={busy} hitSlop={8}>
                  <Text style={styles.link}>{S.signIn.resend}</Text>
                </Pressable>
                <Pressable
                  hitSlop={8}
                  onPress={() => {
                    setStep('email');
                    setCode('');
                    setError(null);
                  }}
                >
                  <Text style={styles.link}>{S.signIn.useDifferentEmail}</Text>
                </Pressable>
              </View>
            </>
          )}

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <Text style={styles.legal}>
            {S.signIn.legalPrefix}
            <Text style={styles.legalLink} onPress={() => Linking.openURL(TERMS_URL)}>
              {S.signIn.terms}
            </Text>
            {S.signIn.and}
            <Text style={styles.legalLink} onPress={() => Linking.openURL(PRIVACY_URL)}>
              {S.signIn.privacy}
            </Text>
            .
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0B1220' },
  hero: { flex: 1, minHeight: 300, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: SP.xl },
  heroCompact: { minHeight: 0, paddingBottom: SP.md },
  stack: { width: 260, height: 220, marginBottom: SP.lg },
  sample: { position: 'absolute', left: 0, right: 0 },
  brand: { fontSize: 40, fontWeight: '900', color: '#FFFFFF', letterSpacing: -1 },
  tagline: { fontSize: 18, lineHeight: 24, color: '#CBD5E1', textAlign: 'center', marginTop: SP.xs },
  sheetWrap: { backgroundColor: C.surface, borderTopLeftRadius: 28, borderTopRightRadius: 28 },
  sheet: { padding: SP.xl, paddingBottom: 40, gap: SP.md },
  subtitle: { ...T.callout, textAlign: 'center' },
  codeTitle: { ...T.title, textAlign: 'center' },
  input: {
    backgroundColor: C.bg,
    borderRadius: R.md,
    paddingHorizontal: SP.lg,
    paddingVertical: 15,
    fontSize: 17,
    color: C.text,
  },
  codeInput: { fontSize: 28, letterSpacing: 10, textAlign: 'center', fontWeight: '700' },
  orRow: { flexDirection: 'row', alignItems: 'center', gap: SP.md },
  orLine: { flex: 1, height: StyleSheet.hairlineWidth, backgroundColor: C.border },
  orText: T.footnote,
  apple: { height: 50, width: '100%' },
  links: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: SP.xs },
  link: { color: C.tint, fontSize: 15, fontWeight: '500' },
  error: { color: C.danger, textAlign: 'center' },
  legal: { ...T.caption, textAlign: 'center', lineHeight: 17, marginTop: SP.sm },
  legalLink: { color: C.secondary, textDecorationLine: 'underline' },
});
