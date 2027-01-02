import { StyleSheet } from 'react-native';
import { colors } from '../../../theme';

export const styles = StyleSheet.create({
  content: { paddingHorizontal: 16, paddingTop: 5, paddingBottom: 34 },

  panel: {
    backgroundColor: colors.primary,
    padding: 16,
    paddingTop: 20,
    borderRadius: 21,
    overflow: 'hidden',
  },
  title: {
    fontSize: 26,
    color: 'white',
    fontWeight: '700',
    letterSpacing: -0.7,
    marginBottom: 19,
  },
  searchRow: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  filters: {
    backgroundColor: '#FFDA6C',
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categories: {
    paddingVertical: 15,
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 10,
  },
  results: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
    marginBottom: 13,
  },
  heading: {
    color: colors.text,
    fontWeight: '700',
    fontSize: 20,
    letterSpacing: -0.5,
  },
  count: { color: colors.textMuted, fontWeight: '600', fontSize: 12 },
  noResults: {
    color: colors.textMuted,
    fontSize: 13,
    textAlign: 'center',
    paddingVertical: 32,
  },
  propertyLoading: { paddingVertical: 30 },
  propertyErrorWrap: {
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 26,
  },
  propertyError: { color: colors.textMuted, fontSize: 12, textAlign: 'center' },
  retryButton: {
    marginTop: 12,
    borderRadius: 18,
    backgroundColor: colors.primary,
    paddingHorizontal: 18,
    paddingVertical: 9,
  },
  retryText: { color: '#fff', fontSize: 12, fontWeight: '700' },
});
