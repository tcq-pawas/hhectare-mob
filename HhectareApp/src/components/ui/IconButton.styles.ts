import { StyleSheet } from 'react-native';
import { colors, radius, shadows, spacing } from '../../theme';

export const styles = StyleSheet.create({
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconButtonActive: { backgroundColor: colors.primarySoft },
  iconButtonText: { fontSize: 18, color: colors.primary },
  iconButtonTextActive: { color: colors.primary },
});
