import { StyleSheet } from 'react-native';
import { colors } from '../../../theme';

export const styles = StyleSheet.create({
  action: { marginTop: 15 },
  content: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 35 },
  intro: { color: colors.textMuted, fontSize: 12, marginBottom: 15 },
  plan: {
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    marginBottom: 12,
  },
  popular: { borderColor: colors.accent, borderWidth: 1.5 },
  badge: {
    alignSelf: 'flex-start',
    color: colors.primary,
    backgroundColor: colors.accentSoft,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 0.6,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 99,
    marginBottom: 10,
  },
  planName: { color: colors.text, fontFamily: 'Georgia', fontSize: 19 },
  price: {
    color: colors.primary,
    fontSize: 26,
    fontWeight: '800',
    marginTop: 6,
  },
  per: { color: colors.textMuted, fontSize: 10, fontWeight: '400' },
  feature: { color: colors.textMuted, fontSize: 10, marginTop: 9 },
});
