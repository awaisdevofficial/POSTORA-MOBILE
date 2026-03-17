import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { colors, typography, commonStyles } from '../theme';

type Params = { reason?: string };

export default function BannedScreen({ onBack }: { onBack: () => void }) {
  const route = useRoute();
  const reason = (route.params as Params)?.reason;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Account restricted</Text>
      <Text style={styles.body}>Your account has been restricted. Contact support if you believe this is an error.</Text>
      {reason ? <Text style={styles.reason}>{reason}</Text> : null}
      <TouchableOpacity style={commonStyles.secondaryButton} onPress={onBack} activeOpacity={0.8}>
        <Text style={commonStyles.secondaryButtonText}>Back</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 24, justifyContent: 'center' },
  title: { ...typography.title, marginBottom: 12, textAlign: 'center' },
  body: { ...typography.subtitle, marginBottom: 16, textAlign: 'center' },
  reason: { ...typography.bodySmall, color: colors.textMuted, textAlign: 'center', marginBottom: 24, fontStyle: 'italic' },
  secondaryButton: commonStyles.secondaryButton,
  secondaryButtonText: commonStyles.secondaryButtonText,
});
