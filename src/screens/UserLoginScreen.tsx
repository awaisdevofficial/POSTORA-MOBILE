import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ActivityIndicator, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';
import { useAuth } from '../context/AuthContext';
import { apiCalls } from '../api';
import { MOBILE_REDIRECT_SCHEME } from '../config';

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

export default function UserLoginScreen({ onBack }: { onBack: () => void }) {
  const { setToken } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  const handleLogin = async () => {
    setError(null);
    if (!email.trim() || !password) {
      setError('Enter email and password');
      return;
    }
    setLoading(true);
    try {
      const { redirectUrl } = await apiCalls.loginEmail(email.trim(), password, MOBILE_REDIRECT_SCHEME);
      const result = await WebBrowser.openAuthSessionAsync(redirectUrl, MOBILE_REDIRECT_SCHEME);
      if (result.type === 'success' && result.url) {
        const { access_token, refresh_token } = parseTokenFromUrl(result.url);
        if (access_token) setToken(access_token, refresh_token ?? null);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <TouchableOpacity onPress={onBack} style={styles.back}>
        <Text style={styles.backText}>← Back</Text>
      </TouchableOpacity>
      <Text style={styles.title}>User login</Text>
      <Text style={styles.subtitle}>Sign in with your account email and password.</Text>
      {error ? <View style={styles.errorBox}><Text style={styles.errorText}>{error}</Text></View> : null}
      <TextInput
        style={styles.input}
        placeholder="Email"
        placeholderTextColor="#9CA3AF"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        autoComplete="email"
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        placeholderTextColor="#9CA3AF"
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
      <Text style={styles.hint}>After tapping Sign in, complete the sign-in in the browser, then return here.</Text>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F8FC',
    paddingHorizontal: 24,
    paddingTop: 56,
  },
  back: { marginBottom: 24 },
  backText: { fontSize: 16, color: '#6366F1', fontWeight: '500' },
  title: { fontSize: 28, fontWeight: '700', color: '#10153E', marginBottom: 8 },
  subtitle: { fontSize: 15, color: '#6B7098', marginBottom: 24 },
  errorBox: { backgroundColor: '#FEE2E2', padding: 12, borderRadius: 12, marginBottom: 16 },
  errorText: { color: '#B91C1C', fontSize: 14 },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    marginBottom: 16,
    color: '#10153E',
  },
  button: {
    backgroundColor: '#6366F1',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonDisabled: { opacity: 0.7 },
  buttonText: { color: '#fff', fontSize: 17, fontWeight: '600' },
  hint: { fontSize: 13, color: '#6B7098', marginTop: 16, textAlign: 'center' },
});
