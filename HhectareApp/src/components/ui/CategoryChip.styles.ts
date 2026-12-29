import { StyleSheet } from 'react-native';
import { colors } from '../../theme';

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
  chipCompact: { height: 29, paddingHorizontal: 11, marginRight: 6 },
  chipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: { color: colors.textMuted, fontSize: 12, fontWeight: '600' },
  chipTextCompact: { fontSize: 10, fontWeight: '600' },
  chipTextSelected: { color: '#fff' },
});
