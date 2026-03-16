import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { useAdmin } from '../context/AdminContext';
import { apiCalls } from '../api';

type Log = { id: string; action: string; created_at: string; admin_email?: string; details?: unknown };

export default function AdminLogsScreen() {
  const { admin } = useAdmin();
  const [logs, setLogs] = useState<Log[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    if (!admin) return;
    setError(null);
    try {
      const data = await apiCalls.adminLogs(admin.key, admin.email, 50);
      setLogs(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [admin]);

  const renderItem = ({ item }: { item: Log }) => (
    <View style={styles.card}>
      <Text style={styles.action}>{item.action}</Text>
      {item.admin_email && <Text style={styles.email}>{item.admin_email}</Text>}
      <Text style={styles.date}>{new Date(item.created_at).toLocaleString()}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Admin logs</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <FlatList
        data={logs}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
        ListEmptyComponent={!loading && !error ? <Text style={styles.empty}>No logs</Text> : null}
        contentContainerStyle={styles.list}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F8FC' },
  title: { fontSize: 28, fontWeight: '700', color: '#10153E', marginBottom: 16, paddingHorizontal: 24, paddingTop: 24 },
  error: { color: '#B91C1C', paddingHorizontal: 24, marginBottom: 8 },
  list: { padding: 24, paddingBottom: 40 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  action: { fontSize: 15, fontWeight: '600', color: '#10153E' },
  email: { fontSize: 13, color: '#6B7098', marginTop: 4 },
  date: { fontSize: 12, color: '#9CA3AF', marginTop: 4 },
  empty: { textAlign: 'center', color: '#6B7098', marginTop: 24 },
});
