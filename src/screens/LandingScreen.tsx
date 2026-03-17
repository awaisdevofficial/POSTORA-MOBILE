import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import PostoraIcon from '../components/PostoraIcon';
import { colors, typography, commonStyles } from '../theme';

export default function LandingScreen({
  onUserLogin,
  onSignup,
  onAdminLogin,
  onPricing,
  onTerms,
  onPrivacy,
  onRefund,
}: {
  onUserLogin: () => void;
  onSignup: () => void;
  onAdminLogin: () => void;
  onPricing: () => void;
  onTerms: () => void;
  onPrivacy: () => void;
  onRefund: () => void;
}) {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <PostoraIcon size={64} style={styles.logo} />
      <Text style={styles.title}>POSTORA</Text>
      <Text style={styles.tagline}>LinkedIn automation — posts, engagement, comments.</Text>
      <TouchableOpacity style={styles.primaryButton} onPress={onUserLogin} activeOpacity={0.8}>
        <Text style={styles.primaryButtonText}>Sign in</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.signupButton} onPress={onSignup} activeOpacity={0.8}>
        <Text style={styles.signupButtonText}>Sign up</Text>
      </TouchableOpacity>
      <Text style={styles.signupNote}>New? Sign up on the web, then sign in here.</Text>
      <TouchableOpacity style={styles.secondaryButton} onPress={onAdminLogin} activeOpacity={0.8}>
        <Text style={styles.secondaryButtonText}>Admin panel</Text>
      </TouchableOpacity>
      <View style={styles.footer}>
        <TouchableOpacity onPress={onPricing}><Text style={styles.link}>Pricing</Text></TouchableOpacity>
        <Text style={styles.dot}> · </Text>
        <TouchableOpacity onPress={onTerms}><Text style={styles.link}>Terms</Text></TouchableOpacity>
        <Text style={styles.dot}> · </Text>
        <TouchableOpacity onPress={onPrivacy}><Text style={styles.link}>Privacy</Text></TouchableOpacity>
        <Text style={styles.dot}> · </Text>
        <TouchableOpacity onPress={onRefund}><Text style={styles.link}>Refund</Text></TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 24, paddingTop: 48, paddingBottom: 48, alignItems: 'center' },
  logo: { marginBottom: 16, alignSelf: 'center' },
  title: { ...typography.titleLarge, textAlign: 'center', marginBottom: 8 },
  tagline: { ...typography.subtitle, textAlign: 'center', marginBottom: 32 },
  primaryButton: { ...commonStyles.primaryButton, width: '100%', marginBottom: 12 },
  primaryButtonText: commonStyles.primaryButtonText,
  signupButton: { ...commonStyles.secondaryButton, width: '100%', marginBottom: 12 },
  signupButtonText: commonStyles.secondaryButtonText,
  signupNote: { ...typography.bodySmall, color: colors.textSecondary, textAlign: 'center', marginBottom: 16 },
  secondaryButton: { ...commonStyles.secondaryButton, width: '100%', marginBottom: 12 },
  secondaryButtonText: commonStyles.secondaryButtonText,
  footer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', marginTop: 32 },
  link: { ...typography.bodySmall, color: colors.primary },
  dot: { ...typography.bodySmall, color: colors.textMuted },
});
