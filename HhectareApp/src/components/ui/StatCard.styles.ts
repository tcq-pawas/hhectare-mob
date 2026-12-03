import { StyleSheet } from 'react-native';
import { colors, radius, shadows, spacing } from '../../theme';

export const styles = StyleSheet.create({
  statCard: {
    flex: 1,
    minWidth: 96,
    backgroundColor: '#fff',
    borderRadius: 15,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
  },
  statValue: { fontSize: 24, color: colors.primary, fontWeight: '800' },
  statLabel: { fontSize: 11, color: colors.textMuted, marginTop: 4 },
  statTrend: {
    color: colors.success,
    fontSize: 10,
    marginTop: 8,
    fontWeight: '700',
  },
});
