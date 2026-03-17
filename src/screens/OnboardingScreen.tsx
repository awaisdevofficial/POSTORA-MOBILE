import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Alert,
  Linking,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { getUserIdFromToken } from '../utils/jwt';
import { WEB_APP_URL } from '../config';
import { isSupabaseConfigured, getSupabase } from '../supabase';
import type { UserContentSettingsRow, LinkedInConnectionRow, ScheduleRow } from '../types/supabase';
import { colors, typography, commonStyles, fonts } from '../theme';

const DEFAULT_DAYS = ['Monday', 'Wednesday', 'Friday'];
const DEFAULT_TIME_SLOTS = ['09:00', '12:00', '18:00'];

export default function OnboardingScreen({ onBack }: { onBack: () => void }) {
  const { token } = useAuth();
  const userId = getUserIdFromToken(token ?? null);
  const [contentSettings, setContentSettings] = useState<UserContentSettingsRow | null>(null);
  const [linkedin, setLinkedin] = useState<LinkedInConnectionRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!userId || !isSupabaseConfigured()) {
      setLoading(false);
      return;
    }
    setError(null);
    try {
      const supabase = getSupabase();
      const [contentRes, linkedinRes] = await Promise.all([
        supabase.from('user_content_settings').select('*').eq('user_id', userId).maybeSingle(),
        supabase.from('linkedin_connections').select('*').eq('user_id', userId).maybeSingle(),
      ]);
      setContentSettings((contentRes.data as UserContentSettingsRow) ?? { user_id: userId });
      setLinkedin((linkedinRes.data as LinkedInConnectionRow) ?? null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load');
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  const saveContentSettings = async () => {
    if (!userId || !isSupabaseConfigured() || !contentSettings || saving) return;
    setSaving(true);
    setError(null);
    try {
      const supabase = getSupabase();
      const row: UserContentSettingsRow = {
        ...contentSettings,
        user_id: userId,
        updated_at: new Date().toISOString(),
      };
      const { error: err } = await supabase.from('user_content_settings').upsert(row, { onConflict: 'user_id' });
      if (err) throw err;
      setContentSettings(row);
      Alert.alert('Saved', 'Content settings updated.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const saveSchedules = async () => {
    if (!userId || !isSupabaseConfigured() || saving) return;
    setSaving(true);
    setError(null);
    try {
      const supabase = getSupabase();
      await supabase.from('schedules').delete().eq('user_id', userId);
      const rows: ScheduleRow[] = DEFAULT_DAYS.map((day) => ({
        user_id: userId,
        day,
        time_slots: DEFAULT_TIME_SLOTS,
        enabled: true,
      }));
      const { error: err } = await supabase.from('schedules').insert(rows);
      if (err) throw err;
      Alert.alert('Saved', 'Default schedule set (Mon, Wed, Fri).');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save schedule');
    } finally {
      setSaving(false);
    }
  };

  const openWeb = () => Linking.openURL(`${WEB_APP_URL}/onboarding`);

  if (!isSupabaseConfigured()) {
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <TouchableOpacity onPress={onBack} style={commonStyles.backLink}>
          <Text style={commonStyles.backLinkText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Onboarding</Text>
        <Text style={styles.body}>Complete setup on the web app for the best experience.</Text>
        <TouchableOpacity style={commonStyles.primaryButton} onPress={openWeb} activeOpacity={0.8}>
          <Text style={commonStyles.primaryButtonText}>Open onboarding on web</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  if (loading) {
    return (
      <View style={styles.container}>
        <TouchableOpacity onPress={onBack} style={commonStyles.backLink}>
          <Text style={commonStyles.backLinkText}>← Back</Text>
        </TouchableOpacity>
        <ActivityIndicator size="large" color={colors.primary} style={styles.loader} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <TouchableOpacity onPress={onBack} style={commonStyles.backLink}>
        <Text style={commonStyles.backLinkText}>← Back</Text>
      </TouchableOpacity>
      <Text style={styles.title}>Onboarding</Text>
      <Text style={styles.body}>LinkedIn connection, content preferences, and posting schedule.</Text>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      <View style={styles.card}>
        <Text style={styles.cardTitle}>LinkedIn connection</Text>
        <Text style={styles.cardValue}>
          {linkedin?.is_active ? 'Connected' : 'Not connected'}
        </Text>
        <TouchableOpacity style={styles.webLink} onPress={openWeb}>
          <Text style={styles.webLinkText}>Connect or reconnect on web</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Content settings</Text>
        <TextInput
          style={styles.input}
          placeholder="Niche (e.g. SaaS, marketing)"
          placeholderTextColor={colors.textPlaceholder}
          value={contentSettings?.niche ?? ''}
          onChangeText={(v) => setContentSettings((s) => (s ? { ...s, niche: v || null } : { user_id: userId!, niche: v || null }))}
        />
        <TextInput
          style={styles.input}
          placeholder="Post tone (e.g. professional, casual)"
          placeholderTextColor={colors.textPlaceholder}
          value={contentSettings?.post_tone ?? ''}
          onChangeText={(v) => setContentSettings((s) => (s ? { ...s, post_tone: v || null } : { user_id: userId!, post_tone: v || null }))}
        />
        <TextInput
          style={styles.input}
          placeholder="Target audience"
          placeholderTextColor={colors.textPlaceholder}
          value={contentSettings?.target_audience ?? ''}
          onChangeText={(v) => setContentSettings((s) => (s ? { ...s, target_audience: v || null } : { user_id: userId!, target_audience: v || null }))}
        />
        <TouchableOpacity
          style={[commonStyles.primaryButton, styles.saveBtn, saving && styles.buttonDisabled]}
          onPress={saveContentSettings}
          disabled={saving}
          activeOpacity={0.8}
        >
          {saving ? <ActivityIndicator color="#fff" size="small" /> : <Text style={commonStyles.primaryButtonText}>Save content settings</Text>}
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Posting schedule</Text>
        <Text style={styles.cardValue}>Default: Mon, Wed, Fri at 09:00, 12:00, 18:00</Text>
        <TouchableOpacity
          style={[commonStyles.secondaryButton, styles.saveBtn, saving && styles.buttonDisabled]}
          onPress={saveSchedules}
          disabled={saving}
          activeOpacity={0.8}
        >
          <Text style={commonStyles.secondaryButtonText}>Set default schedule</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.webLink} onPress={openWeb}>
          <Text style={styles.webLinkText}>Customize schedule on web</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.openWebButton} onPress={openWeb} activeOpacity={0.8}>
        <Text style={styles.openWebText}>Open full onboarding on web</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 24, paddingBottom: 48 },
  loader: { marginTop: 24 },
  title: { ...typography.title, marginBottom: 16 },
  body: { ...typography.body, color: colors.textSecondary, marginBottom: 24 },
  errorText: { ...typography.error, marginBottom: 12 },
  card: { ...commonStyles.card, marginBottom: 16 },
  cardTitle: { fontSize: 16, fontFamily: fonts.semiBold, color: colors.textPrimary, marginBottom: 8 },
  cardValue: { fontSize: 14, fontFamily: fonts.regular, color: colors.textSecondary, marginBottom: 12 },
  input: { ...commonStyles.input, marginBottom: 12 },
  saveBtn: { marginTop: 8 },
  buttonDisabled: { opacity: 0.7 },
  webLink: { marginTop: 12 },
  webLinkText: { fontSize: 14, fontFamily: fonts.medium, color: colors.primary },
  openWebButton: { marginTop: 8, paddingVertical: 14, alignItems: 'center', borderWidth: 1, borderColor: colors.border, borderRadius: 12 },
  openWebText: { fontSize: 15, color: colors.textSecondary },
});
