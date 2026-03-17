import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Linking } from 'react-native';
import { WEB_APP_URL } from '../config';
import { colors, typography, commonStyles } from '../theme';

export default function TermsScreen({ onBack }: { onBack: () => void }) {
  const openWeb = () => Linking.openURL(`${WEB_APP_URL}/terms-and-conditions`);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <TouchableOpacity onPress={onBack} style={commonStyles.backLink}>
        <Text style={commonStyles.backLinkText}>← Back</Text>
      </TouchableOpacity>
      <Text style={styles.title}>Terms and conditions</Text>
      <Text style={styles.body}>View the full terms and conditions on the web app.</Text>
      <TouchableOpacity style={commonStyles.primaryButton} onPress={openWeb} activeOpacity={0.8}>
        <Text style={commonStyles.primaryButtonText}>Open on web</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 24, paddingBottom: 48 },
  title: { ...typography.title, marginBottom: 16 },
  body: { ...typography.body, color: colors.textSecondary, marginBottom: 24 },
  primaryButton: commonStyles.primaryButton,
  primaryButtonText: commonStyles.primaryButtonText,
});
