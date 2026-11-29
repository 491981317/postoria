import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/data/AuthContext';
import { isEmail } from '@/lib/format';
import { S } from '@/lib/strings';

export default function SignInScreen() {
  const { sendCode, verifyCode } = useAuth();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async (fn: () => Promise<void>) => {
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
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>{S.signIn.title}</Text>
          <Text style={styles.subtitle}>{S.signIn.subtitle}</Text>
        </View>

        {step === 'email' ? (
          <>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder={S.signIn.emailPlaceholder}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="emailAddress"
              returnKeyType="next"
              onSubmitEditing={onSend}
              style={styles.input}
            />
            <PrimaryButton label={S.signIn.sendCode} onPress={onSend} busy={busy} />
          </>
        ) : (
          <>
            <Text style={styles.info}>{S.signIn.codeSentTo(email.trim())}</Text>
            <TextInput
              value={code}
              onChangeText={(v) => setCode(v.replace(/\D/g, '').slice(0, 8))}
              placeholder={S.signIn.codePlaceholder}
              keyboardType="number-pad"
              autoComplete="one-time-code"
              textContentType="oneTimeCode"
              onSubmitEditing={onVerify}
              style={[styles.input, styles.codeInput]}
            />
            <PrimaryButton label={S.signIn.verify} onPress={onVerify} busy={busy} disabled={code.length < 6} />
            <View style={styles.links}>
              <Pressable onPress={() => run(() => sendCode(email))} disabled={busy}>
                <Text style={styles.link}>{S.signIn.resend}</Text>
              </Pressable>
              <Pressable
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
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function PrimaryButton({
  label,
  onPress,
  busy,
  disabled,
}: {
  label: string;
  onPress: () => void;
  busy: boolean;
  disabled?: boolean;
}) {
  const off = busy || disabled;
  return (
    <Pressable onPress={onPress} disabled={off} style={[styles.button, off && { opacity: 0.5 }]}>
      {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>{label}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F2F2F7' },
  container: { flex: 1, padding: 24, justifyContent: 'center', gap: 16 },
  header: { alignItems: 'center', gap: 6, marginBottom: 24 },
  title: { fontSize: 34, fontWeight: '700' },
  subtitle: { fontSize: 16, color: '#666' },
  info: { fontSize: 15, color: '#333', textAlign: 'center' },
  input: { backgroundColor: '#fff', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14, fontSize: 17 },
  codeInput: { fontSize: 24, letterSpacing: 6, textAlign: 'center' },
  button: { backgroundColor: '#007AFF', borderRadius: 12, paddingVertical: 15, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 17, fontWeight: '600' },
  links: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 4 },
  link: { color: '#007AFF', fontSize: 15 },
  error: { color: '#D33', textAlign: 'center' },
});
