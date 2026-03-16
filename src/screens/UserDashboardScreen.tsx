import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, RefreshControl, ScrollView } from 'react-native';
import { apiCalls } from '../api';
import { useAuth } from '../context/AuthContext';

export default function UserDashboardScreen() {
  const { token } = useAuth();
  const [flags, setFlags] = useState<Record<string, { enabled: boolean; message: string }>>({});
  const [paused, setPaused] = useState<boolean | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    if (!token) return;
    setError(null);
    try {
      const [f, p] = await Promise.all([
        apiCalls.getFeatureFlags(token),
        apiCalls.getGenerationPaused(token).catch(() => ({ generation_paused: false })),
      ]);
      setFlags(f);
      setPaused(p.generation_paused);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load');
    }
  };

  useEffect(() => {
    load();
  }, [token]);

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
      <Text style={styles.title}>Dashboard</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {paused !== null && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Generation</Text>
          <Text style={styles.cardValue}>{paused ? 'Paused' : 'Active'}</Text>
        </View>
      )}
      {Object.keys(flags).length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Feature flags</Text>
          {Object.entries(flags).map(([key, v]) => (
            <Text key={key} style={styles.flagRow}>
              {key}: {v.enabled ? 'On' : 'Off'} {!v.enabled && v.message ? `(${v.message})` : ''}
            </Text>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F8FC' },
  content: { padding: 24, paddingBottom: 40 },
  title: { fontSize: 28, fontWeight: '700', color: '#10153E', marginBottom: 20 },
  error: { color: '#B91C1C', marginBottom: 16 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cardTitle: { fontSize: 16, fontWeight: '600', color: '#10153E', marginBottom: 8 },
  cardValue: { fontSize: 15, color: '#6B7098' },
  flagRow: { fontSize: 14, color: '#6B7098', marginTop: 4 },
});
