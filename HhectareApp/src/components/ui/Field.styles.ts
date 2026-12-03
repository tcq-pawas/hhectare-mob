import { StyleSheet } from 'react-native';
import { colors, radius, shadows, spacing } from '../../theme';

export const styles = StyleSheet.create({
  fieldWrap: { marginBottom: 15 },
  fieldLabel: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 7,
  },
  fieldBox: {
    minHeight: 50,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 13,
  },
  fieldMultiline: { minHeight: 104, alignItems: 'flex-start', paddingTop: 8 },
  fieldInput: {
    flex: 1,
    color: colors.text,
    fontSize: 14,
    paddingVertical: 10,
  },
  multilineInput: { minHeight: 82, textAlignVertical: 'top' },
});
