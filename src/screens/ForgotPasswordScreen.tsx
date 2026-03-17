import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Linking, TextInput, ActivityIndicator, Alert } from 'react-native';
import { WEB_APP_URL } from '../config';
import { isSupabaseConfigured, getSupabase } from '../supabase';
import PostoraIcon from '../components/PostoraIcon';
import { colors, typography, commonStyles, fonts } from '../theme';

export default function ForgotPasswordScreen({ onBack }: { onBack: () => void }) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const openWeb = () => Linking.openURL(`${WEB_APP_URL}/auth/forgot-password`);

  const handleSubmit = async () => {
    const trimmed = email.trim();
    if (!trimmed) {
      Alert.alert('Email required', 'Enter your account email.');
      return;
    }
    if (!isSupabaseConfigured()) {
      openWeb();
      return;
    }
    setLoading(true);
    try {
      const supabase = getSupabase();
      const { error } = await supabase.auth.resetPasswordForEmail(trimmed, {
        redirectTo: `${WEB_APP_URL}/auth/reset-password`,
      });
      if (error) throw error;
      setSent(true);
    } catch (e) {
      Alert.alert('Error', e instanceof Error ? e.message : 'Failed to send reset email. Try the web app.');
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <View style={styles.container}>
        <TouchableOpacity onPress={onBack} style={commonStyles.backLink}>
          <Text style={commonStyles.backLinkText}>← Back</Text>
        </TouchableOpacity>
        <PostoraIcon size={48} style={styles.logo} />
        <Text style={styles.title}>Check your email</Text>
        <Text style={styles.subtitle}>We sent a password reset link to {email.trim()}. Open the link to set a new password.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={onBack} style={commonStyles.backLink}>
        <Text style={commonStyles.backLinkText}>← Back</Text>
      </TouchableOpacity>
      <PostoraIcon size={48} style={styles.logo} />
      <Text style={styles.title}>Forgot password</Text>
      <Text style={styles.subtitle}>Enter your email and we'll send a reset link.</Text>
      <TextInput
        style={commonStyles.input}
        placeholder="Email"
        placeholderTextColor={colors.textMuted}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <TouchableOpacity style={[commonStyles.primaryButton, loading && styles.buttonDisabled]} onPress={handleSubmit} disabled={loading} activeOpacity={0.8}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={commonStyles.primaryButtonText}>Send reset link</Text>}
      </TouchableOpacity>
      <TouchableOpacity style={styles.webLink} onPress={openWeb}>
        <Text style={styles.webLinkText}>Open forgot password on web</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 24, paddingTop: 56 },
  logo: { marginBottom: 16, alignSelf: 'center' },
  title: { ...typography.title, marginBottom: 8 },
  subtitle: { ...typography.subtitle, marginBottom: 24 },
  primaryButton: commonStyles.primaryButton,
  primaryButtonText: commonStyles.primaryButtonText,
  buttonDisabled: { opacity: 0.7 },
  webLink: { marginTop: 16, alignSelf: 'center' },
  webLinkText: { fontSize: 15, fontFamily: fonts.medium, color: colors.primary },
});
