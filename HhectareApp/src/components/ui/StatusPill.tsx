import React from 'react';
import { Text, View } from 'react-native';
import { styles } from './StatusPill.styles';

export function StatusPill({ status }: { status: string }) {
  const tone =
    status === 'Active' || status === 'Responded'
      ? styles.pillGreen
      : status === 'Scheduled'
      ? styles.pillGold
      : styles.pillGray;
  return (
    <View style={[styles.statusPill, tone]}>
      <Text style={styles.statusPillText}>{status}</Text>
    </View>
  );
}
