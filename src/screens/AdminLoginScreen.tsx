import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { useAdmin } from '../context/AdminContext';
import { apiCalls } from '../api';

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
  container: { flex: 1, backgroundColor: '#F6F8FC', paddingHorizontal: 24, paddingTop: 56 },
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
  button: { backgroundColor: '#6366F1', paddingVertical: 16, borderRadius: 12, alignItems: 'center', marginTop: 8 },
  buttonDisabled: { opacity: 0.7 },
  buttonText: { color: '#fff', fontSize: 17, fontWeight: '600' },
});
