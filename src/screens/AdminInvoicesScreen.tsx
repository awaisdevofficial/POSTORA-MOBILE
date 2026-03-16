import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { useAdmin } from '../context/AdminContext';
import { apiCalls } from '../api';

type Invoice = { id: string; user_id: string; status: string; amount: number; created_at: string; email?: string };

export default function AdminInvoicesScreen() {
  const { admin } = useAdmin();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    if (!admin) return;
    setError(null);
    try {
      const data = await apiCalls.adminInvoices(admin.key, admin.email);
      setInvoices(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [admin]);

  const renderItem = ({ item }: { item: Invoice }) => (
    <View style={styles.card}>
      <Text style={styles.id}>#{item.id.slice(0, 8)}</Text>
      <Text style={styles.status}>{item.status}</Text>
      <Text style={styles.amount}>${Number(item.amount || 0).toFixed(2)}</Text>
      {item.email && <Text style={styles.email}>{item.email}</Text>}
      <Text style={styles.date}>{new Date(item.created_at).toLocaleDateString()}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Invoices</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <FlatList
        data={invoices}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
        ListEmptyComponent={!loading && !error ? <Text style={styles.empty}>No invoices</Text> : null}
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
    padding: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  id: { fontSize: 14, color: '#6B7098', marginBottom: 4 },
  status: { fontSize: 16, fontWeight: '600', color: '#10153E' },
  amount: { fontSize: 15, color: '#6366F1', marginTop: 4 },
  email: { fontSize: 13, color: '#6B7098', marginTop: 4 },
  date: { fontSize: 13, color: '#9CA3AF', marginTop: 4 },
  empty: { textAlign: 'center', color: '#6B7098', marginTop: 24 },
});
