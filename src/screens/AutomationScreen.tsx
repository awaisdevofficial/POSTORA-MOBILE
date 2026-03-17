import React, { useCallback, useEffect, useState } from 'react';
import { Text, StyleSheet, TouchableOpacity, ScrollView, Linking, View, RefreshControl, ActivityIndicator, Alert, Switch } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { apiCalls } from '../api';
import { useAuth } from '../context/AuthContext';
import { getUserIdFromToken } from '../utils/jwt';
import { handleApiError } from '../utils/handleApiError';
import { is401 } from '../api';
import { WEB_APP_URL } from '../config';
import { isSupabaseConfigured, getSupabase } from '../supabase';
import type { EngagementSettingsRow } from '../types/supabase';
import { colors, typography, commonStyles, fonts } from '../theme';

export default function AutomationScreen({ onBack }: { onBack?: () => void }) {
  const { token, tryRefreshToken } = useAuth();
  const navigation = useNavigation();
  const userId = getUserIdFromToken(token ?? null);
  const [kieStatus, setKieStatus] = useState<{ hasKey: boolean; valid: boolean; paid: boolean; credits: number } | null>(null);
  const [engagementSettings, setEngagementSettings] = useState<EngagementSettingsRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [triggering, setTriggering] = useState<'like' | 'reply' | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!token) return;
    setError(null);
    try {
      const k = await apiCalls.getKieKeyStatus(token);
      setKieStatus(k);
      if (userId && isSupabaseConfigured()) {
        const supabase = getSupabase();
        const { data } = await supabase.from('engagement_settings').select('*').eq('user_id', userId).maybeSingle();
        setEngagementSettings((data as EngagementSettingsRow) ?? { user_id: userId });
      }
    } catch (e) {
      if (is401(e)) {
        const ok = await tryRefreshToken();
        if (ok) return load();
      }
      if (handleApiError(e, navigation as any)) return;
      setError(e instanceof Error ? e.message : 'Failed to load');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token, userId, tryRefreshToken, navigation]);

  useEffect(() => {
    load();
  }, [load]);

  const onRefresh = () => {
    setRefreshing(true);
    load();
  };

  const triggerLike = async () => {
    if (!token) return;
    const userId = getUserIdFromToken(token);
    if (!userId) {
      setError('Could not get user');
      return;
    }
    setTriggering('like');
    setError(null);
    try {
      await apiCalls.triggerLikeComment(token, { user_id: userId });
      Alert.alert('Done', 'Like & comment automation triggered.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Trigger failed');
    } finally {
      setTriggering(null);
    }
  };

  const triggerReply = async () => {
    if (!token) return;
    const userId = getUserIdFromToken(token);
    if (!userId) {
      setError('Could not get user');
      return;
    }
    setTriggering('reply');
    setError(null);
    try {
      await apiCalls.triggerReplyComments(token, { user_id: userId });
      Alert.alert('Done', 'Reply-to-comments automation triggered.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Trigger failed');
    } finally {
      setTriggering(null);
    }
  };

  const openWeb = () => Linking.openURL(`${WEB_APP_URL}/dashboard/automation`);

  const updateEngagement = async (updates: Partial<EngagementSettingsRow>) => {
    if (!userId || !isSupabaseConfigured() || saving) return;
    setSaving(true);
    try {
      const supabase = getSupabase();
      const row: EngagementSettingsRow = { ...engagementSettings, ...updates, user_id: userId };
      const { error } = await supabase.from('engagement_settings').upsert(row, { onConflict: 'user_id' });
      if (error) throw error;
      setEngagementSettings(row);
    } catch (e) {
      Alert.alert('Error', e instanceof Error ? e.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {onBack ? (
        <TouchableOpacity onPress={onBack} style={commonStyles.backLink}>
          <Text style={commonStyles.backLinkText}>← Back</Text>
        </TouchableOpacity>
      ) : null}
      <Text style={styles.title}>Automation</Text>
      <Text style={styles.body}>Trigger automation and manage KIE key. Full settings on web.</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}

      {userId && isSupabaseConfigured() && engagementSettings !== null && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Engagement settings</Text>
          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Auto liking</Text>
            <Switch
              value={engagementSettings.auto_liking ?? false}
              onValueChange={(v) => updateEngagement({ auto_liking: v })}
              disabled={saving}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor="#fff"
            />
          </View>
          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Auto commenting</Text>
            <Switch
              value={engagementSettings.auto_commenting ?? false}
              onValueChange={(v) => updateEngagement({ auto_commenting: v })}
              disabled={saving}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor="#fff"
            />
          </View>
          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Auto replying</Text>
            <Switch
              value={engagementSettings.auto_replying ?? false}
              onValueChange={(v) => updateEngagement({ auto_replying: v })}
              disabled={saving}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor="#fff"
            />
          </View>
        </View>
      )}

      {loading ? (
        <ActivityIndicator size="small" color={colors.primary} style={styles.loader} />
      ) : kieStatus ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>KIE API key</Text>
          <Text style={styles.cardRow}>
            Key set: {kieStatus.hasKey ? 'Yes' : 'No'} · Valid: {kieStatus.valid ? 'Yes' : 'No'} · Paid: {kieStatus.paid ? 'Yes' : 'No'}
          </Text>
          {kieStatus.credits > 0 && <Text style={styles.cardHint}>Credits: {kieStatus.credits}</Text>}
          <TouchableOpacity style={styles.webLink} onPress={openWeb}>
            <Text style={styles.webLinkText}>Add or manage key on web</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Trigger automation</Text>
        <TouchableOpacity
          style={[commonStyles.primaryButton, styles.triggerButton, triggering === 'like' && styles.buttonDisabled]}
          onPress={triggerLike}
          disabled={!!triggering}
          activeOpacity={0.8}
        >
          {triggering === 'like' ? <ActivityIndicator color="#fff" size="small" /> : <Text style={commonStyles.primaryButtonText}>Trigger like & comment</Text>}
        </TouchableOpacity>
        <TouchableOpacity
          style={[commonStyles.secondaryButton, styles.triggerButton, triggering === 'reply' && styles.buttonDisabled]}
          onPress={triggerReply}
          disabled={!!triggering}
          activeOpacity={0.8}
        >
          {triggering === 'reply' ? <ActivityIndicator color={colors.primary} size="small" /> : <Text style={commonStyles.secondaryButtonText}>Trigger reply to comments</Text>}
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.openWebButton} onPress={openWeb} activeOpacity={0.8}>
        <Text style={styles.openWebText}>Open full automation settings on web</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 24, paddingBottom: 48 },
  title: { ...typography.title, marginBottom: 16 },
  body: { ...typography.body, color: colors.textSecondary, marginBottom: 16 },
  error: { ...typography.error, marginBottom: 12 },
  loader: { marginVertical: 16 },
  card: { ...commonStyles.card, marginBottom: 16 },
  cardTitle: { fontSize: 16, fontFamily: fonts.semiBold, color: colors.textPrimary, marginBottom: 8 },
  cardRow: { fontSize: 14, fontFamily: fonts.regular, color: colors.textSecondary, marginBottom: 4 },
  cardHint: { fontSize: 13, fontFamily: fonts.regular, color: colors.textMuted, marginTop: 4 },
  webLink: { marginTop: 12 },
  webLinkText: { fontSize: 14, fontFamily: fonts.medium, color: colors.primary },
  triggerButton: { marginTop: 12 },
  buttonDisabled: { opacity: 0.7 },
  openWebButton: { marginTop: 8, paddingVertical: 14, alignItems: 'center', borderWidth: 1, borderColor: colors.border, borderRadius: 12 },
  openWebText: { fontSize: 15, color: colors.textSecondary },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  switchLabel: { fontSize: 15, fontFamily: fonts.regular, color: colors.textPrimary },
});
