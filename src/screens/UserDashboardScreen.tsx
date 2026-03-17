import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, RefreshControl, ScrollView, TouchableOpacity, Switch, ActivityIndicator, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { apiCalls } from '../api';
import { useAuth } from '../context/AuthContext';
import { getUserIdFromToken } from '../utils/jwt';
import { handleApiError } from '../utils/handleApiError';
import { is401 } from '../api';
import { isSupabaseConfigured, getSupabase } from '../supabase';
import { useRealtimeTable } from '../hooks/useRealtime';
import type { PostRow, EngagementLogRow, CommentReplyRow } from '../types/supabase';
import { colors, typography, commonStyles, fonts } from '../theme';

export default function UserDashboardScreen() {
  const { token, tryRefreshToken } = useAuth();
  const navigation = useNavigation();
  const userId = getUserIdFromToken(token ?? null);
  const [flags, setFlags] = useState<Record<string, { enabled: boolean; message: string }>>({});
  const [paused, setPaused] = useState<boolean | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [togglingPause, setTogglingPause] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [stats, setStats] = useState({
    postsTotal: 0,
    postsPending: 0,
    postsPosted: 0,
    engagements: 0,
  });
  const [recentPosts, setRecentPosts] = useState<PostRow[]>([]);
  const [recentEngagement, setRecentEngagement] = useState<EngagementLogRow[]>([]);
  const [recentReplies, setRecentReplies] = useState<CommentReplyRow[]>([]);

  const loadSupabase = useCallback(async () => {
    if (!userId || !isSupabaseConfigured()) return;
    try {
      const supabase = getSupabase();
      const [postsRes, engagementRes, repliesRes] = await Promise.all([
        supabase.from('posts').select('id, status, content, created_at', { count: 'exact' }).eq('user_id', userId).order('created_at', { ascending: false }).limit(50),
        supabase.from('engagement_logs').select('id, created_at', { count: 'exact' }).eq('user_id', userId).order('created_at', { ascending: false }).limit(20),
        supabase.from('comment_replies').select('id, created_at', { count: 'exact' }).eq('user_id', userId).order('created_at', { ascending: false }).limit(20),
      ]);
      const posts = (postsRes.data ?? []) as PostRow[];
      const engagement = (engagementRes.data ?? []) as EngagementLogRow[];
      const replies = (repliesRes.data ?? []) as CommentReplyRow[];
      setRecentPosts(posts);
      setRecentEngagement(engagement);
      setRecentReplies(replies);
      const postsPending = posts.filter((p) => p.status === 'pending' || p.status === 'approved').length;
      const postsPosted = posts.filter((p) => p.status === 'posted').length;
      setStats({
        postsTotal: postsRes.count ?? posts.length,
        postsPending,
        postsPosted,
        engagements: engagementRes.count ?? engagement.length,
      });
    } catch {
      // Supabase optional; leave stats at 0
    }
  }, [userId]);

  const load = useCallback(async () => {
    if (!token) return;
    setError(null);
    try {
      const [f, p] = await Promise.all([
        apiCalls.getFeatureFlags(token),
        apiCalls.getGenerationPaused(token).catch(() => ({ generation_paused: false })),
      ]);
      setFlags(f);
      setPaused(p.generation_paused);
      await loadSupabase();
    } catch (e) {
      if (is401(e)) {
        const ok = await tryRefreshToken();
        if (ok) return load();
      }
      if (handleApiError(e, navigation as any)) return;
      setError(e instanceof Error ? e.message : 'Failed to load');
    }
  }, [token, tryRefreshToken, loadSupabase, navigation]);

  useEffect(() => {
    load();
  }, [load]);

  useRealtimeTable('posts', userId, loadSupabase);
  useRealtimeTable('engagement_logs', userId, loadSupabase);
  useRealtimeTable('comment_replies', userId, loadSupabase);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const onTogglePause = async (value: boolean) => {
    if (!token || togglingPause) return;
    setTogglingPause(true);
    try {
      await apiCalls.setGenerationPaused(token, value);
      setPaused(value);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to update');
    } finally {
      setTogglingPause(false);
    }
  };

  const onGenerateNow = async () => {
    if (!token || generating) return;
    setGenerating(true);
    setError(null);
    try {
      await apiCalls.triggerGenerate(token);
      Alert.alert('Done', 'Generation triggered. New posts may appear on the web dashboard shortly.');
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Generation failed');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <Text style={styles.title}>Home</Text>
      <Text style={styles.subtitle}>Your posts, schedule, and connection status at a glance.</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Posts</Text>
          <Text style={styles.statValue}>{isSupabaseConfigured() ? stats.postsTotal : '—'}</Text>
          <Text style={styles.statHint}>Total generated</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Pending</Text>
          <Text style={styles.statValue}>{isSupabaseConfigured() ? stats.postsPending : '—'}</Text>
          <Text style={styles.statHint}>Awaiting approval</Text>
        </View>
      </View>
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Published</Text>
          <Text style={styles.statValue}>{isSupabaseConfigured() ? stats.postsPosted : '—'}</Text>
          <Text style={styles.statHint}>Posted to LinkedIn</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Engagements</Text>
          <Text style={styles.statValue}>{isSupabaseConfigured() ? stats.engagements : '—'}</Text>
          <Text style={styles.statHint}>Like & comment</Text>
        </View>
      </View>

      {paused !== null && (
        <View style={styles.card}>
          <View style={styles.cardRow}>
            <Text style={styles.cardTitle}>Generation</Text>
            {togglingPause ? (
              <ActivityIndicator size="small" color={colors.primary} />
            ) : (
              <Switch
                value={!paused}
                onValueChange={(v) => onTogglePause(!v)}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#fff"
              />
            )}
          </View>
          <Text style={styles.cardValue}>{paused ? 'Paused' : 'Active'}</Text>
          <TouchableOpacity
            style={[styles.generateButton, generating && styles.buttonDisabled]}
            onPress={onGenerateNow}
            disabled={generating}
            activeOpacity={0.8}
          >
            {generating ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={styles.generateButtonText}>Generate now</Text>
            )}
          </TouchableOpacity>
        </View>
      )}
      {Object.keys(flags).length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Feature flags</Text>
          {Object.entries(flags).map(([key, v]) => (
            <Text key={key} style={styles.flagRow}>
              {key}: {v.enabled ? 'On' : 'Off'} {!v.enabled && v.message ? `(${v.message})` : ''}
            </Text>
          ))}
        </View>
      )}

      <View style={styles.card}>
        <Text style={styles.cardTitle}>LinkedIn Connection</Text>
        <Text style={styles.cardValue}>Manage in Settings or on web</Text>
        <TouchableOpacity style={styles.cardButton} onPress={() => (navigation as any).navigate('Settings')}>
          <Text style={styles.cardButtonText}>Manage connection</Text>
        </TouchableOpacity>
      </View>

      {(recentPosts.length > 0 || recentEngagement.length > 0 || recentReplies.length > 0) && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Recent activity</Text>
          {recentPosts.length > 0 && (
            <Text style={styles.quickStatRow}>Posts: {recentPosts.slice(0, 3).map((p) => p.status).join(', ')}</Text>
          )}
          {recentEngagement.length > 0 && (
            <Text style={styles.quickStatRow}>Engagements: {recentEngagement.length} recent</Text>
          )}
          {recentReplies.length > 0 && (
            <Text style={styles.quickStatRow}>Comment replies: {recentReplies.length} recent</Text>
          )}
        </View>
      )}

      <View style={styles.card}>
        <Text style={styles.cardTitle}>More</Text>
        <TouchableOpacity style={styles.linkRow} onPress={() => (navigation as any).navigate('Posts')}>
          <Text style={styles.linkText}>Posts activity</Text>
          <Text style={styles.arrow}>→</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.linkRow} onPress={() => (navigation as any).navigate('Comments')}>
          <Text style={styles.linkText}>Comments activity</Text>
          <Text style={styles.arrow}>→</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.linkRow} onPress={() => (navigation as any).navigate('Automation')}>
          <Text style={styles.linkText}>Automation settings</Text>
          <Text style={styles.arrow}>→</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 24, paddingBottom: 40 },
  title: { ...typography.title, marginBottom: 4 },
  subtitle: { ...typography.bodySmall, color: colors.textSecondary, marginBottom: 20 },
  error: { ...typography.error, marginBottom: 16 },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  statCard: {
    flex: 1,
    ...commonStyles.cardSmall,
    marginBottom: 0,
  },
  statLabel: { ...typography.bodySmall, marginBottom: 4 },
  statValue: { fontSize: 20, fontFamily: fonts.bold, color: colors.textPrimary },
  statHint: { fontSize: 12, fontFamily: fonts.regular, color: colors.textMuted, marginTop: 4 },
  card: commonStyles.card,
  cardRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  cardTitle: { fontSize: 16, fontFamily: fonts.semiBold, color: colors.textPrimary, marginBottom: 8 },
  cardValue: { fontSize: 15, fontFamily: fonts.regular, color: colors.textSecondary },
  cardHint: { fontSize: 13, fontFamily: fonts.regular, color: colors.textMuted, marginTop: 8 },
  generateButton: {
    marginTop: 12,
    paddingVertical: 14,
    alignItems: 'center',
    borderRadius: 12,
    backgroundColor: colors.primary,
    minHeight: 48,
  },
  generateButtonText: { ...commonStyles.primaryButtonText },
  buttonDisabled: { opacity: 0.7 },
  cardButton: {
    marginTop: 12,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardButtonText: { fontSize: 15, fontFamily: fonts.medium, color: colors.primary },
  quickStatRow: { fontSize: 13, fontFamily: fonts.regular, color: colors.textSecondary },
  flagRow: { fontSize: 14, fontFamily: fonts.regular, color: colors.textSecondary, marginTop: 4 },
  linkRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  linkText: { fontSize: 16, fontFamily: fonts.medium, color: colors.primary },
  arrow: { fontSize: 16, color: colors.textMuted },
});
