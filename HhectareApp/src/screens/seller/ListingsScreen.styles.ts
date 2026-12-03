import { StyleSheet } from 'react-native';
import { colors, radius, shadows, spacing } from '../../theme';

export const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 35 },
  subtitle: { color: colors.textMuted, fontSize: 12 },
  filters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 15,
    marginBottom: 11,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#fff',
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 14,
    padding: 10,
    marginBottom: 10,
  },
  image: { width: 73, height: 75, borderRadius: 10 },
  title: { color: colors.text, fontFamily: 'Georgia', fontSize: 14 },
  meta: { color: colors.textMuted, fontSize: 9, marginTop: 5 },
  chevron: { color: colors.primary, fontSize: 22 },
});
