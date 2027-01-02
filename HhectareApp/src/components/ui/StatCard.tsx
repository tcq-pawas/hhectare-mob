import { usePreferences } from '../../context/Preferences';
import { useStyles } from '../../theme/useStyles';
import React from 'react';
import { Text, View } from 'react-native';
import { styles as baseStyles } from './StatCard.styles';

export function StatCard({
  value,
  label,
  trend,
}: {
  value: string;
  label: string;
  trend?: string;
}) {
  const { t } = usePreferences();
  const styles = useStyles(baseStyles);
  return (
    <View style={styles.statCard}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{t(label)}</Text>
      {trend && <Text style={styles.statTrend}>{trend}</Text>}
    </View>
  );
}
