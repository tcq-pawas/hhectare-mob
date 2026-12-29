import { StyleSheet } from 'react-native';
import { colors } from '../../../theme';

export const styles = StyleSheet.create({
  errorText: { color: '#B34D48', marginTop: 10 },
  secondaryAction: { marginTop: 10 },
  primaryAction: { marginTop: 20 },
  contentColumn: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 40 },
  intro: { color: colors.textMuted, fontSize: 12, marginBottom: 18 },
  preview: { padding: 4 },
  previewEyebrow: {
    color: colors.primaryLight,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
    marginBottom: 8,
  },
  previewBody: { color: colors.textMuted, fontSize: 12, lineHeight: 19 },
  pending: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 13,
    borderRadius: 13,
    backgroundColor: colors.primarySoft,
    marginTop: 17,
  },
  pendingIcon: { color: colors.primary, fontSize: 17 },
  pendingTitle: { color: colors.primary, fontWeight: '800', fontSize: 11 },
  pendingSub: { color: colors.textMuted, fontSize: 9, marginTop: 4 },
});
