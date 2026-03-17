import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, ActivityIndicator } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { getUserIdFromToken } from '../utils/jwt';
import { isSupabaseConfigured, getSupabase } from '../supabase';
import { useRealtimeTable } from '../hooks/useRealtime';
import type { EngagementLogRow, CommentReplyRow, ReplyLogRow } from '../types/supabase';
import { colors, typography, commonStyles, fonts } from '../theme';

type Section = 'engagement' | 'replies' | 'reply_logs';

export default function CommentsActivityScreen({ onBack }: { onBack?: () => void }) {
  const { token } = useAuth();
  const userId = getUserIdFromToken(token ?? null);
  const [engagement, setEngagement] = useState<EngagementLogRow[]>([]);
  const [replies, setReplies] = useState<CommentReplyRow[]>([]);
  const [replyLogs, setReplyLogs] = useState<ReplyLogRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [section, setSection] = useState<Section>('engagement');

  const load = useCallback(async () => {
    if (!userId || !isSupabaseConfigured()) {
      setLoading(false);
      return;
    }
    try {
      const supabase = getSupabase();
      const [engRes, repRes, logRes] = await Promise.all([
        supabase.from('engagement_logs').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(100),
        supabase.from('comment_replies').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(100),
        supabase.from('reply_logs').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(100),
      ]);
      setEngagement((engRes.data ?? []) as EngagementLogRow[]);
      setReplies((repRes.data ?? []) as CommentReplyRow[]);
      setReplyLogs((logRes.data ?? []) as ReplyLogRow[]);
    } catch {
      // ignore
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  useRealtimeTable('engagement_logs', userId, load);
  useRealtimeTable('comment_replies', userId, load);
  useRealtimeTable('reply_logs', userId, load);

  const onRefresh = () => {
    setRefreshing(true);
    load();
  };

  const formatDate = (d: string | undefined) => (d ? new Date(d).toLocaleString() : '—');

  if (!isSupabaseConfigured()) {
    return (
      <View style={styles.container}>
        {onBack ? (
          <TouchableOpacity onPress={onBack} style={commonStyles.backLink}>
            <Text style={commonStyles.backLinkText}>← Back</Text>
          </TouchableOpacity>
        ) : null}
        <Text style={styles.title}>Comments activity</Text>
        <Text style={styles.body}>Configure Supabase in .env to view engagement and reply activity here.</Text>
      </View>
    );
  }

  const sections = [
    { key: 'engagement' as const, label: 'Engagement logs', data: engagement },
    { key: 'replies' as const, label: 'Comment replies', data: replies },
    { key: 'reply_logs' as const, label: 'Reply logs', data: replyLogs },
  ];

  const current = sections.find((s) => s.key === section);
  const listData = current?.data ?? [];

  return (
    <View style={styles.container}>
      {onBack ? (
        <TouchableOpacity onPress={onBack} style={commonStyles.backLink}>
          <Text style={commonStyles.backLinkText}>← Back</Text>
        </TouchableOpacity>
      ) : null}
      <Text style={styles.title}>Comments activity</Text>
      <View style={styles.tabs}>
        {sections.map((s) => (
          <TouchableOpacity
            key={s.key}
            style={[styles.tab, section === s.key && styles.tabActive]}
            onPress={() => setSection(s.key)}
          >
            <Text style={[styles.tabText, section === s.key && styles.tabTextActive]}>{s.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
      {loading ? (
        <ActivityIndicator size="large" color={colors.primary} style={styles.loader} />
      ) : (
        <FlatList
          data={listData}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.date}>{formatDate(item.created_at)}</Text>
              {section === 'engagement' && (
                <Text style={styles.content}>{(item as EngagementLogRow).action ?? 'engagement'}</Text>
              )}
              {section === 'replies' && (
                <Text style={styles.content}>Comment reply</Text>
              )}
              {section === 'reply_logs' && (
                <Text style={styles.content}>Reply sent</Text>
              )}
            </View>
          )}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListEmptyComponent={<Text style={styles.empty}>No activity</Text>}
          contentContainerStyle={styles.list}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  title: { ...typography.title, marginBottom: 12, paddingHorizontal: 24 },
  body: { ...typography.body, color: colors.textSecondary, paddingHorizontal: 24 },
  tabs: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 24, marginBottom: 12, gap: 8 },
  tab: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  tabActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  tabText: { fontSize: 14, color: colors.textSecondary },
  tabTextActive: { color: '#fff', fontFamily: fonts.semiBold },
  loader: { marginTop: 24 },
  list: { padding: 24, paddingBottom: 40 },
  card: { ...commonStyles.card, marginBottom: 12 },
  date: { ...typography.caption, marginBottom: 4 },
  content: { fontSize: 14, color: colors.textSecondary },
  empty: { textAlign: 'center', color: colors.textMuted, marginTop: 24 },
});
