import { StyleSheet } from 'react-native';
import { colors } from '../../../theme';

export const styles = StyleSheet.create({
  message: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 35 },
  body: {
    color: colors.textMuted,
    fontSize: 12,
    lineHeight: 19,
    marginTop: 8,
    marginBottom: 20,
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.primarySoft,
    borderRadius: 13,
    padding: 12,
    marginBottom: 9,
  },
  noticeRead: { backgroundColor: '#fff' },
  noticeIcon: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  noticeTitle: { color: colors.text, fontSize: 11, fontWeight: '700' },
  noticeSub: { color: colors.textMuted, fontSize: 9, marginTop: 4 },
  unread: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.accent,
  },
});
