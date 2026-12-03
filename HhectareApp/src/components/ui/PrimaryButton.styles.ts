import { StyleSheet } from 'react-native';
import { colors, radius, shadows, spacing } from '../../theme';

export const styles = StyleSheet.create({
  button: {
    minHeight: 50,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonSmall: { minHeight: 42, paddingHorizontal: 16 },
  buttonGold: { backgroundColor: colors.accent },
  buttonGreen: { backgroundColor: colors.primary },
  buttonOutline: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: colors.primary,
  },
  pressed: { opacity: 0.78 },
  buttonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  buttonTextGold: { color: colors.primary },
  buttonTextOutline: { color: colors.primary },
  buttonTextSmall: { fontSize: 13 },
});
