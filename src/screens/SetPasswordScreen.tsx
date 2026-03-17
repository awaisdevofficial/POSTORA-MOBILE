import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { apiCalls } from '../api';
import { colors, typography, commonStyles } from '../theme';

export default function SetPasswordScreen({ onBack }: { onBack: () => void }) {
  const { token } = useAuth();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async () => {
    setError(null);
    if (!password || password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match');
      return;
    }
    if (!token) return;
    setLoading(true);
    try {
      await apiCalls.setPassword(token, password);
      setSuccess(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to set password');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Password set</Text>
        <Text style={styles.subtitle}>Your password has been set. You can sign in with it next time.</Text>
        <TouchableOpacity style={commonStyles.primaryButton} onPress={onBack} activeOpacity={0.8}>
          <Text style={commonStyles.primaryButtonText}>Back to settings</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <TouchableOpacity onPress={onBack} style={commonStyles.backLink}>
        <Text style={commonStyles.backLinkText}>← Back</Text>
      </TouchableOpacity>
      <Text style={styles.title}>Set password</Text>
      <Text style={styles.subtitle}>Set or update your account password.</Text>
      {error ? <View style={commonStyles.errorBox}><Text style={typography.error}>{error}</Text></View> : null}
      <TextInput
        style={commonStyles.input}
        placeholder="New password"
        placeholderTextColor={colors.textMuted}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoCapitalize="none"
      />
      <TextInput
        style={commonStyles.input}
        placeholder="Confirm password"
        placeholderTextColor={colors.textMuted}
        value={confirm}
        onChangeText={setConfirm}
        secureTextEntry
        autoCapitalize="none"
      />
      <TouchableOpacity
        style={[commonStyles.primaryButton, loading && styles.buttonDisabled]}
        onPress={handleSubmit}
        disabled={loading}
        activeOpacity={0.8}
      >
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={commonStyles.primaryButtonText}>Set password</Text>}
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 24, paddingTop: 56 },
  title: { ...typography.title, marginBottom: 8 },
  subtitle: { ...typography.subtitle, marginBottom: 24 },
  buttonDisabled: { opacity: 0.7 },
});
