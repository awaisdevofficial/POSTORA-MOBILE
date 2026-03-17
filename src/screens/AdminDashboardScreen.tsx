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

  const u = stats?.users ?? {};
  const inv = stats?.invoices ?? { total: 0, totalPaid: 0, totalUnpaid: 0 };
  const cards = [
    { label: 'Total Users', value: u.total ?? 0 },
    { label: 'Pending Approval', value: u.pending ?? 0, badge: 'orange' },
    { label: 'Active / Approved', value: u.approved ?? 0, badge: 'green' },
    { label: 'Expired', value: u.expired ?? 0, badge: 'gray' },
    { label: 'Banned', value: u.banned ?? 0, badge: 'red' },
    { label: 'Total Invoices', value: inv.total ?? 0 },
    { label: 'Total Paid', value: `$${Number(inv.totalPaid ?? 0).toFixed(2)}` },
    { label: 'Total Unpaid', value: `$${Number(inv.totalUnpaid ?? 0).toFixed(2)}` },
  ];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <Text style={styles.title}>Dashboard</Text>
      {admin && <Text style={styles.role}>Signed in as {admin.email} ({admin.role})</Text>}
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <View style={styles.grid}>
        {cards.map(({ label, value, badge }) => (
          <View key={label} style={[styles.card, badge && styles[`badge_${badge}` as keyof typeof styles]]}>
            <Text style={styles.cardLabel}>{label}</Text>
            <Text style={styles.cardValue}>{value}</Text>
          </View>
        ))}
      </View>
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
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  card: {
    width: '48%',
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cardLabel: { fontSize: 12, color: '#6B7098', marginBottom: 4 },
  cardValue: { fontSize: 18, fontWeight: '700', color: '#10153E' },
  badge_orange: { borderLeftWidth: 3, borderLeftColor: '#F59E0B' },
  badge_green: { borderLeftWidth: 3, borderLeftColor: '#10B981' },
  badge_gray: { borderLeftWidth: 3, borderLeftColor: '#6B7280' },
  badge_red: { borderLeftWidth: 3, borderLeftColor: '#EF4444' },
  logoutBtn: { marginTop: 24, paddingVertical: 16, alignItems: 'center', backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: '#E2E8F0' },
  logoutText: { color: '#B91C1C', fontSize: 16, fontWeight: '600' },
});
