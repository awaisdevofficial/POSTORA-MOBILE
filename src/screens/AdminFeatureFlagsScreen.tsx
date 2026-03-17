import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl, TouchableOpacity, Switch } from 'react-native';
import { useAdmin } from '../context/AdminContext';
import { apiCalls } from '../api';

type Flag = { key: string; enabled: boolean; message_type: string; custom_message: string | null };

export default function AdminFeatureFlagsScreen() {
  const { admin } = useAdmin();
  const [flags, setFlags] = useState<Flag[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    if (!admin) return;
    setError(null);
    try {
      const data = await apiCalls.adminFeatureFlags(admin.key, admin.email);
      setFlags(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [admin]);

  const toggle = async (key: string, enabled: boolean) => {
    if (!admin || admin.role === 'viewer') return;
    try {
      await apiCalls.adminPatchFeatureFlags(admin.key, admin.email, { [key]: { enabled } });
      setFlags((prev) => prev.map((f) => (f.key === key ? { ...f, enabled } : f)));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to update');
    }
  };

  const renderItem = ({ item }: { item: Flag }) => (
    <View style={styles.card}>
      <View style={styles.row}>
        <Text style={styles.key}>{item.key}</Text>
        <Switch
          value={item.enabled}
          onValueChange={(v) => toggle(item.key, v)}
          disabled={admin?.role === 'viewer'}
          trackColor={{ false: '#E2E8F0', true: '#6366F1' }}
          thumbColor="#fff"
        />
      </View>
      <Text style={styles.meta}>
        {item.message_type}
        {item.custom_message ? ` · ${item.custom_message}` : ''}
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Feature flags</Text>
      <Text style={styles.subtitle}>Toggle features and set custom messages.</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <FlatList
        data={flags}
        keyExtractor={(item) => item.key}
        renderItem={renderItem}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
        ListEmptyComponent={!loading && !error ? <Text style={styles.empty}>No flags</Text> : null}
        contentContainerStyle={styles.list}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F8FC' },
  title: { fontSize: 28, fontWeight: '700', color: '#10153E', marginBottom: 4, paddingHorizontal: 24, paddingTop: 24 },
  subtitle: { fontSize: 14, color: '#6B7098', marginBottom: 16, paddingHorizontal: 24 },
  error: { color: '#B91C1C', paddingHorizontal: 24, marginBottom: 8 },
  list: { padding: 24, paddingBottom: 40 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  key: { fontSize: 16, fontWeight: '600', color: '#10153E' },
  meta: { fontSize: 13, color: '#6B7098', marginTop: 8 },
  empty: { textAlign: 'center', color: '#6B7098', marginTop: 24 },
});
