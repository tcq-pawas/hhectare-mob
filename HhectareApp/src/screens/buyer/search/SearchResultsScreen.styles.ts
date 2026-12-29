import { StyleSheet } from 'react-native';
import { colors } from '../../../theme';

export const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 35 },
  heading: {
    color: colors.text,
    fontFamily: 'Georgia',
    fontSize: 24,
    marginBottom: 15,
  },
  rail: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 8, marginTop: 13 },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 17,
  },
  count: { color: colors.text, fontSize: 12, fontWeight: '700' },
  filter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 99,
    backgroundColor: '#fff',
    paddingVertical: 9,
    paddingHorizontal: 12,
  },
  filterText: { color: colors.primary, fontSize: 11, fontWeight: '700' },
});
