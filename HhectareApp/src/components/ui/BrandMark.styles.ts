import { StyleSheet } from 'react-native';
import { colors, radius, shadows, spacing } from '../../theme';

export const styles = StyleSheet.create({
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandIconLight: { backgroundColor: colors.accent },
  brandGlyph: {
    color: '#fff',
    fontFamily: 'Georgia',
    fontSize: 22,
    lineHeight: 26,
  },
  brandName: {
    fontSize: 19,
    lineHeight: 21,
    color: colors.primary,
    letterSpacing: -0.6,
    fontWeight: '700',
  },
  textWhite: { color: '#FFFFFF' },
  brandNameSmall: { fontSize: 17 },
  brandTagline: {
    fontSize: 7,
    letterSpacing: 1.6,
    color: colors.textMuted,
    marginTop: 2,
  },
  brandTaglineLight: { color: '#D4DFD8' },
});
