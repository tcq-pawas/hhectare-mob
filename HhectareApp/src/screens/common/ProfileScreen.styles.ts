import { StyleSheet } from 'react-native';
import { colors, radius, shadows, spacing } from '../../theme';

export const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 35 },
  hero: {
    alignItems: 'center',
    paddingVertical: 22,
    backgroundColor: colors.primary,
    borderRadius: 18,
    marginBottom: 15,
  },
  avatar: {
    width: 62,
    height: 62,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent,
  },
  avatarText: { color: colors.primary, fontFamily: 'Georgia', fontSize: 28 },
  name: { color: '#fff', fontFamily: 'Georgia', fontSize: 21, marginTop: 10 },
  email: { color: '#D3E0D8', fontSize: 10, marginTop: 4 },
  tag: {
    color: '#F4ECD7',
    fontSize: 8,
    letterSpacing: 0.8,
    fontWeight: '800',
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 99,
    marginTop: 10,
  },
  menu: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 52,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: 12,
  },
  menuIcon: {
    width: 28,
    textAlign: 'center',
    color: colors.primary,
    fontSize: 17,
  },
  menuLabel: { flex: 1, color: colors.text, fontSize: 12, fontWeight: '600' },
  chevron: { color: colors.textMuted, fontSize: 21 },
});
