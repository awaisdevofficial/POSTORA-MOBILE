import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors, typography, commonStyles } from '../theme';

export default function ExpiredScreen({ onBack }: { onBack: () => void }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Access expired</Text>
      <Text style={styles.body}>Your access has expired. Renew or contact support to continue.</Text>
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
