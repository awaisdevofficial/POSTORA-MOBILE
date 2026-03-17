import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView, Linking } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { apiCalls } from '../api';
import { WEB_APP_URL } from '../config';
import { colors, typography, commonStyles, fonts } from '../theme';

export default function UserSettingsScreen() {
  const { token, logout } = useAuth();
  const navigation = useNavigation();
  const [hasPassword, setHasPassword] = useState<boolean | null>(null);

  useEffect(() => {
    if (!token) return;
    apiCalls.hasPassword(token).then((r) => setHasPassword(r.hasPassword)).catch(() => setHasPassword(null));
  }, [token]);

  const handleLogout = () => {
    Alert.alert('Sign out', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign out', style: 'destructive', onPress: logout },
    ]);
  };

  const openWeb = (path: string) => () => Linking.openURL(`${WEB_APP_URL}${path}`);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Settings</Text>
      <Text style={styles.subtitle}>Manage your account and preferences</Text>

      <Text style={styles.sectionTitle}>Profile</Text>
      <Text style={styles.sectionDesc}>Update your personal details</Text>
      <TouchableOpacity style={styles.row} onPress={openWeb('/dashboard/settings?tab=profile')} activeOpacity={0.8}>
        <Text style={styles.rowText}>Profile information</Text>
        <Text style={styles.arrow}>→</Text>
      </TouchableOpacity>

      <Text style={styles.sectionTitle}>Password</Text>
      <Text style={styles.sectionDesc}>
        {hasPassword === false ? 'Set a password to sign in with email.' : 'Change your password or set one to sign in with email.'}
      </Text>
      <TouchableOpacity style={styles.row} onPress={() => (navigation as any).navigate(hasPassword ? 'ChangePassword' : 'SetPassword')} activeOpacity={0.8}>
        <Text style={styles.rowText}>{hasPassword ? 'Change password' : 'Set password'}</Text>
        <Text style={styles.arrow}>→</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.row} onPress={openWeb('/auth/forgot-password')} activeOpacity={0.8}>
        <Text style={styles.rowText}>Forgot password</Text>
        <Text style={styles.arrow}>→</Text>
      </TouchableOpacity>

      <Text style={styles.sectionTitle}>LinkedIn</Text>
      <Text style={styles.sectionDesc}>Manage your LinkedIn integration</Text>
      <TouchableOpacity style={styles.row} onPress={openWeb('/dashboard/settings?tab=linkedin')} activeOpacity={0.8}>
        <Text style={styles.rowText}>LinkedIn connection</Text>
        <Text style={styles.arrow}>→</Text>
      </TouchableOpacity>

      <Text style={styles.sectionTitle}>Notifications</Text>
      <Text style={styles.sectionDesc}>Choose which emails and alerts you receive</Text>
      <View style={styles.notifList}>
        <Text style={styles.notifItem}>• Approval emails – when a post is ready for approval</Text>
        <Text style={styles.notifItem}>• Publish emails – when a post is published</Text>
        <Text style={styles.notifItem}>• Weekly summary</Text>
        <Text style={styles.notifItem}>• Cookie expired – when LinkedIn session expires</Text>
        <Text style={styles.notifItem}>• System issues – important service alerts</Text>
      </View>
      <TouchableOpacity style={styles.row} onPress={openWeb('/dashboard/settings?tab=notifications')} activeOpacity={0.8}>
        <Text style={styles.rowText}>Manage notification preferences</Text>
        <Text style={styles.arrow}>→</Text>
      </TouchableOpacity>

      <Text style={styles.sectionTitle}>Onboarding</Text>
      <TouchableOpacity style={styles.row} onPress={() => (navigation as any).navigate('Onboarding')} activeOpacity={0.8}>
        <Text style={styles.rowText}>Complete setup on web</Text>
        <Text style={styles.arrow}>→</Text>
      </TouchableOpacity>

      <Text style={[styles.sectionTitle, styles.dangerTitle]}>Danger Zone</Text>
      <Text style={styles.sectionDesc}>Irreversible actions for your account</Text>
      <TouchableOpacity style={styles.row} onPress={openWeb('/dashboard/settings?tab=danger')} activeOpacity={0.8}>
        <Text style={styles.rowText}>Disconnect LinkedIn / account actions</Text>
        <Text style={styles.arrow}>→</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.signOutButton} onPress={handleLogout} activeOpacity={0.8}>
        <Text style={styles.signOutText}>Sign out</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 24, paddingBottom: 48 },
  title: { ...typography.title, marginBottom: 4 },
  subtitle: { ...typography.bodySmall, color: colors.textSecondary, marginBottom: 24 },
  sectionTitle: { fontSize: 15, fontFamily: fonts.semiBold, color: colors.textPrimary, marginTop: 20, marginBottom: 4 },
  sectionDesc: { ...typography.bodySmall, marginBottom: 10 },
  dangerTitle: { color: colors.error },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.card,
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  rowText: { fontSize: 16, fontFamily: fonts.medium, color: colors.textPrimary },
  arrow: { fontSize: 16, color: colors.textMuted },
  notifList: { marginBottom: 12, paddingLeft: 8 },
  notifItem: { ...typography.bodySmall, marginBottom: 4 },
  signOutButton: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 24,
  },
  signOutText: { color: colors.error, fontSize: 16, fontFamily: fonts.semiBold },
});
