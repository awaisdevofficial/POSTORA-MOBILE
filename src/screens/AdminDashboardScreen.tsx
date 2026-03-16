import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, TouchableOpacity, Alert } from 'react-native';
import { useAdmin } from '../context/AdminContext';
import { apiCalls } from '../api';

export default function AdminDashboardScreen() {
  const { admin, logout } = useAdmin();
  const [stats, setStats] = useState<{
    users?: Record<string, number>;
    invoices?: { total: number; totalPaid: number; totalUnpaid: number };
  } | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    if (!admin) return;
    setError(null);
    try {
      const data = await apiCalls.adminStats(admin.key, admin.email);
      setStats(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load');
    }
  };

  useEffect(() => {
    load();
  }, [admin]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <Text style={styles.title}>Admin dashboard</Text>
      {admin && <Text style={styles.role}>Signed in as {admin.email} ({admin.role})</Text>}
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {stats?.users && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Users</Text>
          <Text style={styles.row}>Total: {stats.users.total}</Text>
          <Text style={styles.row}>Pending: {stats.users.pending}</Text>
          <Text style={styles.row}>Approved: {stats.users.approved}</Text>
          <Text style={styles.row}>Banned: {stats.users.banned}</Text>
          <Text style={styles.row}>Expired: {stats.users.expired}</Text>
        </View>
      )}
      {stats?.invoices && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Invoices</Text>
          <Text style={styles.row}>Total: {stats.invoices.total}</Text>
          <Text style={styles.row}>Paid: ${stats.invoices.totalPaid?.toFixed(2) ?? '0'}</Text>
          <Text style={styles.row}>Unpaid: ${stats.invoices.totalUnpaid?.toFixed(2) ?? '0'}</Text>
        </View>
      )}
      <TouchableOpacity
        style={styles.logoutBtn}
        onPress={() => Alert.alert('Sign out', 'Leave admin panel?', [{ text: 'Cancel', style: 'cancel' }, { text: 'Sign out', style: 'destructive', onPress: logout }])}
        activeOpacity={0.8}
      >
        <Text style={styles.logoutText}>Sign out from admin</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F8FC' },
  content: { padding: 24, paddingBottom: 40 },
  title: { fontSize: 28, fontWeight: '700', color: '#10153E', marginBottom: 8 },
  role: { fontSize: 14, color: '#6B7098', marginBottom: 20 },
  error: { color: '#B91C1C', marginBottom: 16 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cardTitle: { fontSize: 16, fontWeight: '600', color: '#10153E', marginBottom: 12 },
  row: { fontSize: 15, color: '#6B7098', marginBottom: 4 },
  logoutBtn: { marginTop: 24, paddingVertical: 16, alignItems: 'center', backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: '#E2E8F0' },
  logoutText: { color: '#B91C1C', fontSize: 16, fontWeight: '600' },
});
