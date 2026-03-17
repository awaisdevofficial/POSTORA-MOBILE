import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors, typography, commonStyles } from '../theme';

export default function PendingScreen({ onBack }: { onBack: () => void }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Pending approval</Text>
      <Text style={styles.body}>Your account is pending approval. You'll be notified when access is granted.</Text>
      <TouchableOpacity style={commonStyles.secondaryButton} onPress={onBack} activeOpacity={0.8}>
        <Text style={commonStyles.secondaryButtonText}>Back</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 24, justifyContent: 'center' },
  title: { ...typography.title, marginBottom: 12, textAlign: 'center' },
  body: { ...typography.subtitle, marginBottom: 32, textAlign: 'center' },
  secondaryButton: commonStyles.secondaryButton,
  secondaryButtonText: commonStyles.secondaryButtonText,
});
