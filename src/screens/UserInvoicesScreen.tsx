import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl, TouchableOpacity } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { apiCalls } from '../api';
import { is401 } from '../api';
import { handleApiError } from '../utils/handleApiError';
import { WEB_APP_URL } from '../config';
import { colors, typography, commonStyles, fonts } from '../theme';

type Invoice = {
  id: string;
  status: string;
  amount?: number;
  created_at?: string;
  invoice_number?: string;
  description?: string;
  due_date?: string | null;
  paid_at?: string | null;
  currency?: string;
};

const formatDate = (d: string | null | undefined) =>
  d ? new Date(d).toLocaleDateString(undefined, { dateStyle: 'medium' }) : '—';

export default function UserInvoicesScreen() {
  const { token, tryRefreshToken } = useAuth();
  const navigation = useNavigation();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(async () => {
    if (!token) return;
    setError(null);
    try {
      const data = await apiCalls.getMyInvoices(token);
      setInvoices(Array.isArray(data) ? data : []);
    } catch (e) {
      if (is401(e)) {
        const ok = await tryRefreshToken();
        if (ok) return load();
      }
      if (handleApiError(e, navigation as any)) return;
      setError(e instanceof Error ? e.message : 'Failed to load invoices');
    } finally {
      setLoading(false);
    }
  }, [token, tryRefreshToken, navigation]);

  useEffect(() => {
    load();
  }, [load]);

  const openViewPrint = () => WebBrowser.openBrowserAsync(`${WEB_APP_URL}/dashboard/invoices`);

  const openInvoiceHtml = (id: string) => (navigation as any).navigate('InvoiceHtml', { invoiceId: id });

  const renderItem = ({ item }: { item: Invoice }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.invoiceNumber}>{item.invoice_number || `#${item.id.slice(0, 8)}`}</Text>
        <View style={[styles.badge, item.status === 'paid' && styles.badgePaid, item.status === 'unpaid' && styles.badgeUnpaid]}>
          <Text style={styles.badgeText}>{item.status}</Text>
        </View>
      </View>
      {(item.amount != null || item.currency) && (
        <Text style={styles.amount}>
          {item.currency || 'USD'} {Number(item.amount ?? 0).toFixed(2)}
        </Text>
      )}
      {item.description ? <Text style={styles.description}>{item.description}</Text> : null}
      <Text style={styles.date}>Due: {formatDate(item.due_date)}</Text>
      {item.paid_at && <Text style={styles.date}>Paid: {formatDate(item.paid_at)}</Text>}
      {item.created_at && <Text style={styles.date}>Created: {formatDate(item.created_at)}</Text>}
      <TouchableOpacity style={styles.viewBtn} onPress={() => openInvoiceHtml(item.id)}>
        <Text style={styles.viewBtnText}>View invoice</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.viewBtn} onPress={openViewPrint}>
        <Text style={styles.viewBtnText}>Open on web</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Invoices</Text>
      <Text style={styles.subtitle}>Your invoices and billing history.</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <FlatList
        data={invoices}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
        ListEmptyComponent={!loading && !error ? <Text style={styles.empty}>No invoices yet</Text> : null}
        contentContainerStyle={styles.list}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  title: { ...typography.title, marginBottom: 4, paddingHorizontal: 24, paddingTop: 24 },
  subtitle: { ...typography.bodySmall, color: colors.textSecondary, marginBottom: 16, paddingHorizontal: 24 },
  error: { ...typography.error, paddingHorizontal: 24, marginBottom: 8 },
  list: { padding: 24, paddingBottom: 40 },
  card: { ...commonStyles.card, marginBottom: 12 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  invoiceNumber: { fontSize: 14, fontFamily: fonts.semiBold, color: colors.primary },
  amount: { fontSize: 18, fontFamily: fonts.bold, color: colors.textPrimary },
  description: { ...typography.bodySmall, marginTop: 6 },
  date: { ...typography.caption, marginTop: 4 },
  viewBtn: { marginTop: 12, paddingVertical: 10, alignItems: 'center', borderRadius: 10, borderWidth: 1, borderColor: colors.border },
  viewBtnText: { fontSize: 14, fontFamily: fonts.medium, color: colors.primary },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, backgroundColor: colors.border },
  badgePaid: { backgroundColor: '#D1FAE5' },
  badgeUnpaid: { backgroundColor: '#FEF3C7' },
  badgeText: { fontSize: 12, fontFamily: fonts.semiBold, color: colors.textPrimary },
  empty: { textAlign: 'center', color: colors.textSecondary, marginTop: 24 },
});
