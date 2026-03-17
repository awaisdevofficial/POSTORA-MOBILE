import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl, TouchableOpacity, Alert } from 'react-native';
import { useAdmin } from '../context/AdminContext';
import { apiCalls } from '../api';

type UserRow = {
  id: string;
  email: string;
  full_name: string;
  status: string;
  plan: string | null;
  created_at: string;
  access_expires_at: string | null;
  ban_reason: string | null;
};

export default function AdminUsersScreen() {
  const { admin } = useAdmin();
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    if (!admin) return;
    setError(null);
    try {
      const data = await apiCalls.adminUsers(admin.key, admin.email);
      setUsers(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [admin]);

  const approve = async (userId: string) => {
    if (!admin) return;
    try {
      await apiCalls.adminApproveUser(admin.key, admin.email, userId, 30);
      await load();
    } catch (e) {
      Alert.alert('Error', e instanceof Error ? e.message : 'Failed');
    }
  };

  const ban = async (userId: string) => {
    if (!admin) return;
    Alert.alert('Ban user', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Ban',
        style: 'destructive',
        onPress: async () => {
          try {
            await apiCalls.adminBanUser(admin.key, admin.email, userId, '');
            await load();
          } catch (e) {
            Alert.alert('Error', e instanceof Error ? e.message : 'Failed');
          }
        },
      },
    ]);
  };

  const unban = async (userId: string) => {
    if (!admin) return;
    try {
      await apiCalls.adminUnbanUser(admin.key, admin.email, userId);
      await load();
    } catch (e) {
      Alert.alert('Error', e instanceof Error ? e.message : 'Failed');
    }
  };

  const extend = async (userId: string) => {
    if (!admin) return;
    try {
      await apiCalls.adminExtendUser(admin.key, admin.email, userId, 30);
      await load();
    } catch (e) {
      Alert.alert('Error', e instanceof Error ? e.message : 'Failed');
    }
  };

  const renderItem = ({ item }: { item: UserRow }) => (
    <View style={styles.card}>
      <Text style={styles.name}>{item.full_name || item.email}</Text>
      <Text style={styles.email}>{item.email}</Text>
      {item.plan ? <Text style={styles.plan}>Plan: {item.plan}</Text> : null}
      <View style={styles.row}>
        <Text style={[styles.badge, item.status === 'approved' && styles.badgeGreen, item.status === 'banned' && styles.badgeRed, item.status === 'pending' && styles.badgeOrange, item.status === 'expired' && styles.badgeGray]}>
          {item.status}
        </Text>
        {item.access_expires_at && (
          <Text style={styles.exp}>Exp: {new Date(item.access_expires_at).toLocaleDateString()}</Text>
        )}
      </View>
      {item.ban_reason ? <Text style={styles.banReason}>Ban reason: {item.ban_reason}</Text> : null}
      {item.notes ? <Text style={styles.notes}>Notes: {item.notes}</Text> : null}
      {admin?.role !== 'viewer' && (
        <View style={styles.actions}>
          {item.status === 'pending' && (
            <TouchableOpacity style={styles.actionBtn} onPress={() => approve(item.id)}>
              <Text style={styles.actionText}>Approve (30 days)</Text>
            </TouchableOpacity>
          )}
          {item.status === 'banned' && (
            <TouchableOpacity style={styles.actionBtn} onPress={() => unban(item.id)}>
              <Text style={styles.actionText}>Unban</Text>
            </TouchableOpacity>
          )}
          {item.status === 'approved' && (
            <>
              <TouchableOpacity style={styles.actionBtn} onPress={() => extend(item.id)}>
                <Text style={styles.actionText}>Extend (30 days)</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.actionBtn, styles.actionDanger]} onPress={() => ban(item.id)}>
                <Text style={styles.actionText}>Ban</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Users</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <FlatList
        data={users}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
        ListEmptyComponent={!loading && !error ? <Text style={styles.empty}>No users</Text> : null}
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
  name: { fontSize: 16, fontWeight: '600', color: '#10153E' },
  email: { fontSize: 14, color: '#6B7098', marginTop: 4 },
  row: { flexDirection: 'row', alignItems: 'center', marginTop: 8, gap: 8 },
  badge: { fontSize: 12, color: '#6B7098', backgroundColor: '#E2E8F0', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  badgeGreen: { backgroundColor: '#D1FAE5', color: '#065F46' },
  badgeRed: { backgroundColor: '#FEE2E2', color: '#B91C1C' },
  badgeOrange: { backgroundColor: '#FEF3C7', color: '#92400E' },
  badgeGray: { backgroundColor: '#F3F4F6', color: '#4B5563' },
  plan: { fontSize: 13, color: '#6B7098', marginTop: 4 },
  exp: { fontSize: 12, color: '#9CA3AF' },
  banReason: { fontSize: 12, color: '#B91C1C', marginTop: 6 },
  notes: { fontSize: 12, color: '#6B7098', marginTop: 4 },
  actions: { flexDirection: 'row', marginTop: 12, gap: 8 },
  actionBtn: { backgroundColor: '#6366F1', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  actionDanger: { backgroundColor: '#B91C1C' },
  actionText: { color: '#fff', fontSize: 13, fontWeight: '500' },
  empty: { textAlign: 'center', color: '#6B7098', marginTop: 24 },
});
