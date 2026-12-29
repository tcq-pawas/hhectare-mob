import { StyleSheet } from 'react-native';
import { colors, radius } from '../../theme';

export const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(9, 24, 17, 0.56)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.background,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 32,
  },
  iconWrap: {
    width: 46,
    height: 46,
    borderRadius: 16,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  icon: { color: colors.primary, fontSize: 24 },
  title: { color: colors.text, fontFamily: 'Georgia', fontSize: 24 },
  copy: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 9,
    marginBottom: 20,
  },
  primary: { minHeight: 50, borderRadius: radius.button },
  secondary: { minHeight: 48, marginTop: 10, borderRadius: radius.button },
});
