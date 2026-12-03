import { StyleSheet } from 'react-native';
import { colors, radius, shadows, spacing } from '../../theme';

export const styles = StyleSheet.create({
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginTop: 28,
    marginBottom: 14,
  },
  eyebrow: {
    fontSize: 9,
    letterSpacing: 1.7,
    fontWeight: '700',
    color: colors.primaryLight,
    marginBottom: 5,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 22,
    lineHeight: 28,
    fontFamily: 'Georgia',
  },
  sectionAction: {
    color: colors.primaryLight,
    fontSize: 12,
    fontWeight: '700',
    paddingBottom: 3,
  },
});
