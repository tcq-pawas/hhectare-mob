import { StyleSheet } from 'react-native';
import { colors } from '../../../theme';

export const styles = StyleSheet.create({
  contactButton: { marginTop: 18 },
  content: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 35 },
  body: {
    color: colors.textMuted,
    fontSize: 12,
    lineHeight: 19,
    marginTop: 8,
    marginBottom: 20,
  },
  faq: {
    backgroundColor: '#fff',
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 13,
    padding: 13,
    marginBottom: 8,
  },
  faqRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  faqTitle: { flex: 1, color: colors.text, fontSize: 11, fontWeight: '700' },
  faqPlus: { color: colors.primary, fontSize: 20, marginLeft: 12 },
  faqAnswer: {
    color: colors.textMuted,
    fontSize: 10,
    lineHeight: 17,
    marginTop: 10,
  },
});
