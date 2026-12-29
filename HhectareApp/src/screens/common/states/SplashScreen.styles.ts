import { StyleSheet } from 'react-native';
import { colors } from '../../../theme';
export const styles = StyleSheet.create({
  spinner: { marginTop: 24 },
  name: {
    color: colors.primary,
    fontSize: 21,
    fontWeight: '800',
    marginTop: 13,
  },
  initial: { color: '#fff', fontFamily: 'Georgia', fontSize: 38 },
  logo: {
    width: 62,
    height: 62,
    borderRadius: 19,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
});
