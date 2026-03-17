import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { apiCalls } from '../api';
import { colors, typography, commonStyles } from '../theme';

export default function ChangePasswordScreen({ onBack }: { onBack: () => void }) {
  const { token } = useAuth();
  const [current, setCurrent] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async () => {
    setError(null);
    if (!current || !newPass || newPass.length < 8) {
      setError('Current password and new password (min 8 characters) required');
      return;
    }
    if (newPass !== confirm) {
      setError('New passwords do not match');
      return;
    }
    if (!token) return;
    setLoading(true);
    try {
      await apiCalls.changePassword(token, current, newPass);
      setSuccess(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Password changed</Text>
        <Text style={styles.subtitle}>Use your new password next time you sign in.</Text>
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
      <Text style={styles.title}>Change password</Text>
      <Text style={styles.subtitle}>Enter your current password and choose a new one.</Text>
      {error ? <View style={commonStyles.errorBox}><Text style={typography.error}>{error}</Text></View> : null}
      <TextInput
        style={commonStyles.input}
        placeholder="Current password"
        placeholderTextColor={colors.textMuted}
        value={current}
        onChangeText={setCurrent}
        secureTextEntry
        autoCapitalize="none"
      />
      <TextInput
        style={commonStyles.input}
        placeholder="New password (min 8 characters)"
        placeholderTextColor={colors.textMuted}
        value={newPass}
        onChangeText={setNewPass}
        secureTextEntry
        autoCapitalize="none"
      />
      <TextInput
        style={commonStyles.input}
        placeholder="Confirm new password"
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
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={commonStyles.primaryButtonText}>Change password</Text>}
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
