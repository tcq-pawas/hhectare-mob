import { StyleSheet } from 'react-native';
import { colors } from '../../../theme';

export const styles = StyleSheet.create({
  action: { marginTop: 10 },
  status: { alignSelf: 'flex-start', marginTop: 10 },
  content: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 35 },
  image: { width: '100%', height: 190, borderRadius: 16, marginBottom: 12 },
  title: { color: colors.text, fontFamily: 'Georgia', fontSize: 25 },
  meta: { color: colors.textMuted, fontSize: 10, marginTop: 5 },
  stats: { flexDirection: 'row', gap: 10, marginTop: 19 },
});
