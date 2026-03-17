import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { useAdmin } from '../context/AdminContext';
import { apiCalls } from '../api';
import PostoraIcon from '../components/PostoraIcon';
import { colors, typography, commonStyles } from '../theme';

export default function AdminLoginScreen({ onBack }: { onBack: () => void }) {
  const { setAdmin } = useAdmin();
  const [email, setEmail] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    setError(null);
    if (!email.trim() || !apiKey.trim()) {
      setError('Enter email and API key');
      return;
    }
    setLoading(true);
    try {
      const data = await apiCalls.adminLogin(email.trim(), apiKey);
      if (data.success && data.admin) {
        await setAdmin({
          email: data.admin.email,
          key: apiKey.trim(),
          role: data.admin.role,
        });
      } else {
        setError('Invalid credentials');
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
      <PostoraIcon size={48} style={styles.logo} />
      <Text style={styles.title}>Admin panel</Text>
      <Text style={styles.subtitle}>Sign in with your admin email and API key.</Text>
      {error ? <View style={styles.errorBox}><Text style={styles.errorText}>{error}</Text></View> : null}
      <TextInput
        style={styles.input}
        placeholder="Admin email"
        placeholderTextColor="#9CA3AF"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        autoComplete="email"
      />
      <TextInput
        style={styles.input}
        placeholder="API key"
        placeholderTextColor="#9CA3AF"
        value={apiKey}
        onChangeText={setApiKey}
        secureTextEntry
      />
      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={handleLogin}
        disabled={loading}
        activeOpacity={0.8}
      >
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Sign in</Text>}
      </TouchableOpacity>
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
});
