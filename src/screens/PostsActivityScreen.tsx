import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { getUserIdFromToken } from '../utils/jwt';
import { apiCalls } from '../api';
import { is401 } from '../api';
import { handleApiError } from '../utils/handleApiError';
import { isSupabaseConfigured, getSupabase } from '../supabase';
import { useRealtimeTable } from '../hooks/useRealtime';
import type { PostRow } from '../types/supabase';
import { colors, typography, commonStyles, fonts } from '../theme';

const TABS = [
  { key: 'all', label: 'All' },
  { key: 'posted', label: 'Posted' },
  { key: 'pending', label: 'Pending' },
  { key: 'approved', label: 'Approved' },
  { key: 'scheduled', label: 'Scheduled' },
  { key: 'rejected', label: 'Rejected' },
] as const;

export default function PostsActivityScreen({ onBack }: { onBack?: () => void }) {
  const { token, tryRefreshToken } = useAuth();
  const navigation = useNavigation();
  const userId = getUserIdFromToken(token ?? null);
  const [posts, setPosts] = useState<PostRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [actioningId, setActioningId] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!userId || !isSupabaseConfigured()) {
      setPosts([]);
      setLoading(false);
      return;
    }
    setError(null);
    try {
      const supabase = getSupabase();
      const { data, error: err } = await supabase
        .from('posts')
        .select('id, user_id, status, content, image_url, video_url, scheduled_at, published_at, created_at, updated_at')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
      if (err) throw new Error(err.message);
      setPosts((data ?? []) as PostRow[]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load posts');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  useRealtimeTable('posts', userId, load);

  const onRefresh = () => {
    setRefreshing(true);
    load();
  };

  const filtered = posts.filter((p) => {
    const matchTab = tab === 'all' || p.status === tab;
    const matchSearch = !search.trim() || (p.content ?? '').toLowerCase().includes(search.toLowerCase().trim());
    return matchTab && matchSearch;
  });

  const runAction = async (
    postId: string,
    action: 'regenerate-image' | 'generate-image' | 'generate-video' | 'regenerate-post' | 'publish' | 'delete'
  ) => {
    if (!token) return;
    setActioningId(postId);
    try {
      if (action === 'regenerate-image') await apiCalls.regenerateImage(token, postId);
      else if (action === 'generate-image') await apiCalls.generateImageForPost(token, postId);
      else if (action === 'generate-video') await apiCalls.generateVideoForPost(token, postId);
      else if (action === 'regenerate-post') await apiCalls.regeneratePost(token, postId);
      else if (action === 'publish') await apiCalls.publishNow(token, postId);
      else if (action === 'delete' && isSupabaseConfigured()) {
        await getSupabase().from('posts').delete().eq('id', postId).eq('user_id', userId!);
      }
      Alert.alert('Done', 'Action completed. List will update shortly.');
      await load();
    } catch (e) {
      if (is401(e)) {
        const ok = await tryRefreshToken();
        if (ok) return runAction(postId, action);
      }
      if (handleApiError(e, navigation as any)) return;
      Alert.alert('Error', e instanceof Error ? e.message : 'Action failed');
    } finally {
      setActioningId(null);
    }
  };

  const confirmDelete = (postId: string) => {
    Alert.alert('Delete post', 'Remove this post?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => runAction(postId, 'delete') },
    ]);
  };

  const renderItem = ({ item }: { item: PostRow }) => {
    const busy = actioningId === item.id;
    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.badge}>{item.status}</Text>
          <Text style={styles.date}>{item.created_at ? new Date(item.created_at).toLocaleDateString() : ''}</Text>
        </View>
        <Text style={styles.content} numberOfLines={3}>{item.content || '—'}</Text>
        <View style={styles.actions}>
          <TouchableOpacity style={styles.actionBtn} onPress={() => runAction(item.id, 'regenerate-image')} disabled={busy}>
            {busy ? <ActivityIndicator size="small" color={colors.primary} /> : <Text style={styles.actionText}>Image</Text>}
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} onPress={() => runAction(item.id, 'generate-video')} disabled={busy}>
            <Text style={styles.actionText}>Video</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} onPress={() => runAction(item.id, 'regenerate-post')} disabled={busy}>
            <Text style={styles.actionText}>Post</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} onPress={() => runAction(item.id, 'publish')} disabled={busy}>
            <Text style={styles.actionText}>Publish</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionBtn, styles.deleteBtn]} onPress={() => confirmDelete(item.id)} disabled={busy}>
            <Text style={styles.deleteText}>Del</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (!isSupabaseConfigured()) {
    return (
      <View style={styles.container}>
        {onBack ? (
          <TouchableOpacity onPress={onBack} style={commonStyles.backLink}>
            <Text style={commonStyles.backLinkText}>← Back</Text>
          </TouchableOpacity>
        ) : null}
        <Text style={styles.title}>Posts activity</Text>
        <Text style={styles.body}>Configure Supabase in .env to view and manage posts here. You can use the web app in the meantime.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {onBack ? (
        <TouchableOpacity onPress={onBack} style={commonStyles.backLink}>
          <Text style={commonStyles.backLinkText}>← Back</Text>
        </TouchableOpacity>
      ) : null}
      <Text style={styles.title}>Posts activity</Text>
      <TextInput
        style={styles.search}
        placeholder="Search posts..."
        placeholderTextColor={colors.textMuted}
        value={search}
        onChangeText={setSearch}
      />
      <View style={styles.tabs}>
        {TABS.map((t) => (
          <TouchableOpacity
            key={t.key}
            style={[styles.tab, tab === t.key && styles.tabActive]}
            onPress={() => setTab(t.key)}
          >
            <Text style={[styles.tabText, tab === t.key && styles.tabTextActive]}>{t.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {loading ? (
        <ActivityIndicator size="large" color={colors.primary} style={styles.loader} />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListEmptyComponent={<Text style={styles.empty}>No posts</Text>}
          contentContainerStyle={styles.list}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  title: { ...typography.title, marginBottom: 8, paddingHorizontal: 24 },
  body: { ...typography.body, color: colors.textSecondary, paddingHorizontal: 24, marginBottom: 16 },
  search: {
    marginHorizontal: 24,
    marginBottom: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: colors.card,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    fontSize: 16,
    color: colors.textPrimary,
  },
  tabs: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 24, marginBottom: 12, gap: 8 },
  tab: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  tabActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  tabText: { fontSize: 14, color: colors.textSecondary },
  tabTextActive: { color: '#fff', fontFamily: fonts.semiBold },
  error: { ...typography.error, paddingHorizontal: 24, marginBottom: 8 },
  loader: { marginTop: 24 },
  list: { padding: 24, paddingBottom: 40 },
  card: { ...commonStyles.card, marginBottom: 12 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  badge: { fontSize: 12, fontFamily: fonts.semiBold, color: colors.primary, textTransform: 'capitalize' },
  date: { ...typography.caption },
  content: { fontSize: 14, color: colors.textSecondary, marginBottom: 12 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  actionBtn: { paddingVertical: 6, paddingHorizontal: 10, borderRadius: 8, backgroundColor: colors.border },
  actionText: { fontSize: 12, fontFamily: fonts.medium, color: colors.textPrimary },
  deleteBtn: { backgroundColor: colors.errorBg },
  deleteText: { fontSize: 12, fontFamily: fonts.medium, color: colors.error },
  empty: { textAlign: 'center', color: colors.textMuted, marginTop: 24 },
});
