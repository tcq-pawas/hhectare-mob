import { StyleSheet } from 'react-native';
import { colors, radius, shadows, spacing } from '../../theme';

export const styles = StyleSheet.create({
  pillGreen: { backgroundColor: colors.primarySoft },
  pillGold: { backgroundColor: colors.accentSoft },
  pillGray: { backgroundColor: colors.surfaceVariant },
  statusPill: { borderRadius: 99, paddingVertical: 5, paddingHorizontal: 10 },
  statusPillText: { color: colors.primary, fontSize: 10, fontWeight: '700' },
});
