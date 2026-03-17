import React from 'react';
import { Text, StyleSheet, TouchableOpacity, View, Linking } from 'react-native';
import { WEB_APP_URL } from '../config';
import PostoraIcon from '../components/PostoraIcon';
import { colors, typography, commonStyles } from '../theme';

export default function SignupScreen({ onBack }: { onBack: () => void }) {
  const openWeb = () => Linking.openURL(`${WEB_APP_URL}/auth/signup`);

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={onBack} style={commonStyles.backLink}>
        <Text style={commonStyles.backLinkText}>← Back</Text>
      </TouchableOpacity>
      <PostoraIcon size={48} style={styles.logo} />
      <Text style={styles.title}>Create account</Text>
      <Text style={styles.subtitle}>Sign up on the web app, then sign in here with the same email and password.</Text>
      <TouchableOpacity style={commonStyles.primaryButton} onPress={openWeb} activeOpacity={0.8}>
        <Text style={commonStyles.primaryButtonText}>Open sign up on web</Text>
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
});
