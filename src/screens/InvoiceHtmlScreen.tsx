import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { WebView } from 'react-native-webview';
import { useAuth } from '../context/AuthContext';
import { getStoredUserToken } from '../storage';
import { apiCalls } from '../api';
import { handleApiError } from '../utils/handleApiError';
import { is401 } from '../api';
import { colors, typography, commonStyles } from '../theme';

type RouteParams = { invoiceId: string };

export default function InvoiceHtmlScreen() {
  const { token, tryRefreshToken } = useAuth();
  const route = useRoute();
  const navigation = useNavigation();
  const invoiceId = (route.params as RouteParams)?.invoiceId;
  const [html, setHtml] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token || !invoiceId) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const data = await apiCalls.getInvoiceHtml(token, invoiceId);
        if (!cancelled) setHtml(data);
      } catch (e) {
        if (is401(e)) {
          const ok = await tryRefreshToken();
          if (ok) {
            const newToken = await getStoredUserToken();
            if (newToken && !cancelled) {
              const data = await apiCalls.getInvoiceHtml(newToken, invoiceId);
              if (!cancelled) setHtml(data);
              return;
            }
          }
        }
        if (!cancelled && handleApiError(e, navigation as any)) return;
        if (!cancelled) setError(e instanceof Error ? e.message : 'Failed to load invoice');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [token, invoiceId, tryRefreshToken, navigation]);

  if (!invoiceId) {
    return (
      <View style={styles.container}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={commonStyles.backLink}>
          <Text style={commonStyles.backLinkText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.error}>Missing invoice ID</Text>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.container}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={commonStyles.backLink}>
          <Text style={commonStyles.backLinkText}>← Back</Text>
        </TouchableOpacity>
        <ActivityIndicator size="large" color={colors.primary} style={styles.loader} />
      </View>
    );
  }

  if (error || !html) {
    return (
      <View style={styles.container}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={commonStyles.backLink}>
          <Text style={commonStyles.backLinkText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.error}>{error || 'Invoice not found'}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBar}>
        <Text style={commonStyles.backLinkText}>← Back</Text>
      </TouchableOpacity>
      <WebView
        source={{ html }}
        style={styles.webview}
        originWhitelist={['*']}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  backBar: { padding: 16, backgroundColor: colors.card, borderBottomWidth: 1, borderBottomColor: colors.border },
  webview: { flex: 1 },
  loader: { marginTop: 24 },
  error: { ...typography.error, padding: 24 },
});
