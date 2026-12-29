import { StyleSheet } from 'react-native';
import { colors } from '../../../theme';

export const styles = StyleSheet.create({
  applyButton: { flex: 2 },
  flexItem: { flex: 1 },
  sortLabel: { marginTop: 15 },
  priceLabel: { marginTop: 18 },
  content: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 35 },
  label: {
    color: colors.text,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
    marginBottom: 9,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 8 },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  switchTitle: { color: colors.text, fontSize: 11, fontWeight: '800' },
  switchHint: { color: colors.textMuted, fontSize: 9, marginTop: 4 },
  buttons: { flexDirection: 'row', gap: 9, marginTop: 22 },
});
