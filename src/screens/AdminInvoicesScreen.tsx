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
      <View style={styles.cardHeader}>
        <Text style={styles.id}>#{item.id.slice(0, 8)} · User {item.user_id?.slice(0, 8) || '—'}</Text>
        <View style={[styles.badge, item.status === 'paid' && styles.badgePaid]}>
          <Text style={styles.badgeText}>{item.status}</Text>
        </View>
      </View>
      <Text style={styles.amount}>${Number(item.amount || 0).toFixed(2)}</Text>
      {item.email ? <Text style={styles.email}>{item.email}</Text> : null}
      <Text style={styles.date}>Created: {new Date(item.created_at).toLocaleDateString()}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Invoices</Text>
      <Text style={styles.subtitle}>All invoices across users.</Text>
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
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  id: { fontSize: 13, color: '#6B7098' },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, backgroundColor: '#E2E8F0' },
  badgePaid: { backgroundColor: '#D1FAE5' },
  badgeText: { fontSize: 12, fontWeight: '600', color: '#10153E' },
  amount: { fontSize: 18, fontWeight: '700', color: '#6366F1' },
  email: { fontSize: 13, color: '#6B7098', marginTop: 4 },
  date: { fontSize: 13, color: '#9CA3AF', marginTop: 4 },
  empty: { textAlign: 'center', color: '#6B7098', marginTop: 24 },
});
