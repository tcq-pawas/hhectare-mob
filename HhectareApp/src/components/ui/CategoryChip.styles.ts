import { StyleSheet } from 'react-native';
import { colors, radius, shadows, spacing } from '../../theme';

export const styles = StyleSheet.create({
  chip: {
    height: 38,
    borderRadius: 99,
    paddingHorizontal: 15,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: '#fff',
    marginRight: 8,
  },
  chipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: { color: colors.textMuted, fontSize: 12, fontWeight: '600' },
  chipTextSelected: { color: '#fff' },
});
