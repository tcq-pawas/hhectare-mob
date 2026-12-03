import { StyleSheet } from 'react-native';
import { colors, radius, shadows, spacing } from '../../theme';

export const styles = StyleSheet.create({
  emptyState: {
    minHeight: 300,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  emptyIcon: { fontSize: 38, color: colors.primary, marginBottom: 12 },
  emptyTitle: {
    fontFamily: 'Georgia',
    fontSize: 22,
    color: colors.text,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 13,
    color: colors.textMuted,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 8,
  },
  emptyButton: { marginTop: 22, minWidth: 190 },
});
