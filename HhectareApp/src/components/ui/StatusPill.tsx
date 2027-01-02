import { usePreferences } from '../../context/Preferences';
import { useStyles } from '../../theme/useStyles';
import React from 'react';
import { Text, View } from 'react-native';
import { styles as baseStyles } from './StatusPill.styles';

export function StatusPill({ status }: { status: string }) {
  const { t } = usePreferences();
  const styles = useStyles(baseStyles);
  const tone =
    status === 'Active' || status === 'Responded'
      ? styles.pillGreen
      : status === 'Scheduled'
      ? styles.pillGold
      : styles.pillGray;
  return (
    <View style={[styles.statusPill, tone]}>
      <Text style={styles.statusPillText}>{t(status)}</Text>
    </View>
  );
}
