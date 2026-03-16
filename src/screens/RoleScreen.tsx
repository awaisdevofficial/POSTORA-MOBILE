import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

export default function RoleScreen({ onUser, onAdmin }: { onUser: () => void; onAdmin: () => void }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Postora</Text>
      <Text style={styles.subtitle}>Choose how to sign in</Text>
      <TouchableOpacity style={styles.primaryButton} onPress={onUser} activeOpacity={0.8}>
        <Text style={styles.primaryButtonText}>User login</Text>
        <Text style={styles.primaryButtonSub}>Dashboard, invoices, settings</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.secondaryButton} onPress={onAdmin} activeOpacity={0.8}>
        <Text style={styles.secondaryButtonText}>Admin panel</Text>
        <Text style={styles.secondaryButtonSub}>Users, invoices, logs</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F8FC',
    paddingHorizontal: 24,
    justifyContent: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#10153E',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7098',
    textAlign: 'center',
    marginBottom: 40,
  },
  primaryButton: {
    backgroundColor: '#6366F1',
    paddingVertical: 18,
    paddingHorizontal: 24,
    borderRadius: 16,
    marginBottom: 16,
  },
  primaryButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },
  primaryButtonSub: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
    marginTop: 4,
  },
  secondaryButton: {
    backgroundColor: '#fff',
    paddingVertical: 18,
    paddingHorizontal: 24,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  secondaryButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#10153E',
  },
  secondaryButtonSub: {
    fontSize: 14,
    color: '#6B7098',
    marginTop: 4,
  },
});
