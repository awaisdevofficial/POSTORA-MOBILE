import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';
import { useAuth } from '../context/AuthContext';
import { loginWithEmailPassword } from '../api';
import { MOBILE_REDIRECT_SCHEME } from '../config';
import PostoraIcon from '../components/PostoraIcon';
import { colors, typography, commonStyles, fonts } from '../theme';

function parseTokenFromUrl(url: string): { access_token?: string; refresh_token?: string } {
  const parsed = Linking.parse(url);
  const fragment = (parsed as { fragment?: string }).fragment;
  if (!fragment) return {};
  const params = new URLSearchParams(fragment);
  return {
    access_token: params.get('access_token') ?? undefined,
    refresh_token: params.get('refresh_token') ?? undefined,
  };
}

const FALLBACK_MSG =
  'In-app login not available yet. Set your password on the web (Settings → Set password), then try again.';

export default function UserLoginScreen({ onBack, onForgotPassword }: { onBack: () => void; onForgotPassword?: () => void }) {
  const { setToken } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [redirectUrl, setRedirectUrl] = useState<string | null>(null);

  useEffect(() => {
    const sub = Linking.addEventListener('url', (event) => {
      const url = event.url;
      if (url.startsWith(MOBILE_REDIRECT_SCHEME)) {
        const { access_token, refresh_token } = parseTokenFromUrl(url);
        if (access_token) {
          setToken(access_token, refresh_token ?? null);
        }
      }
    });
    return () => sub.remove();
  }, [setToken]);

  const openBrowserSignIn = async () => {
    if (!redirectUrl) return;
    const result = await WebBrowser.openAuthSessionAsync(redirectUrl, MOBILE_REDIRECT_SCHEME);
    if (result.type === 'success' && result.url) {
      const { access_token, refresh_token } = parseTokenFromUrl(result.url);
      if (access_token) setToken(access_token, refresh_token ?? null);
    }
  };

  const handleLogin = async () => {
    setError(null);
    setRedirectUrl(null);
    if (!email.trim() || !password) {
      setError('Enter email and password');
      return;
    }
    setLoading(true);
    const result = await loginWithEmailPassword(email.trim(), password);
    setLoading(false);

    if (result.success) {
      setToken(result.access_token, result.refresh_token);
      return;
    }
    if (result.status === 200 && 'needsRedirect' in result && result.redirectUrl) {
      setError(FALLBACK_MSG);
      setRedirectUrl(result.redirectUrl);
      return;
    }
    setError('message' in result ? result.message : 'Login failed. Try again.');
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <TouchableOpacity onPress={onBack} style={styles.back}>
        <Text style={styles.backText}>← Back</Text>
      </TouchableOpacity>
      <PostoraIcon size={48} style={styles.logo} />
      <Text style={styles.title}>Sign in</Text>
      <Text style={styles.subtitle}>Use your Postora account email and password.</Text>
      {error ? <View style={styles.errorBox}><Text style={styles.errorText}>{error}</Text></View> : null}
      <TextInput
        style={styles.input}
        placeholder="Email"
        placeholderTextColor={colors.textPlaceholder}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        autoComplete="email"
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        placeholderTextColor={colors.textPlaceholder}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="password"
      />
      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={handleLogin}
        disabled={loading}
        activeOpacity={0.8}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Sign in</Text>
        )}
      </TouchableOpacity>
      {onForgotPassword ? (
        <TouchableOpacity onPress={onForgotPassword} style={styles.forgotLink}>
          <Text style={styles.forgotText}>Forgot password?</Text>
        </TouchableOpacity>
      ) : null}
      {redirectUrl ? (
        <TouchableOpacity onPress={openBrowserSignIn} style={styles.browserLink}>
          <Text style={styles.forgotText}>Sign in via browser instead</Text>
        </TouchableOpacity>
      ) : null}
      <Text style={styles.hint}>Sign in with your web account. When the server is configured for mobile, you stay in the app with no popup.</Text>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingHorizontal: 24, paddingTop: 56 },
  back: commonStyles.backLink,
  backText: commonStyles.backLinkText,
  logo: { marginBottom: 16, alignSelf: 'center' },
  title: { ...typography.title, marginBottom: 8 },
  subtitle: { ...typography.subtitleSmall, marginBottom: 24 },
  errorBox: commonStyles.errorBox,
  errorText: typography.error,
  input: commonStyles.input,
  button: { ...commonStyles.primaryButton, marginTop: 8 },
  buttonDisabled: { opacity: 0.7 },
  buttonText: commonStyles.primaryButtonText,
  forgotLink: { marginTop: 12, alignSelf: 'center' },
  browserLink: { marginTop: 8, alignSelf: 'center' },
  forgotText: { fontSize: 15, fontFamily: fonts.medium, color: colors.primary },
  hint: { ...typography.caption, marginTop: 16, textAlign: 'center' },
});
