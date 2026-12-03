import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';

export function BackendStatus({
  state,
}: {
  state: 'checking' | 'online' | 'offline';
}) {
  const online = state === 'online';
  const checking = state === 'checking';
  return (
    <View
      style={[
        styles.bar,
        online ? styles.online : checking ? styles.checking : styles.offline,
      ]}
    >
      <Text
        style={[
          styles.dot,
          online
            ? styles.dotOnline
            : checking
            ? styles.dotChecking
            : styles.dotOffline,
        ]}
      >
        ●
      </Text>
      <Text style={styles.text}>FRONTEND: REACT NATIVE</Text>
      <Text style={styles.separator}>·</Text>
      <Text style={styles.text}>
        {checking
          ? 'CHECKING DJANGO API…'
          : online
          ? 'DJANGO API CONNECTED'
          : 'DJANGO API OFFLINE · DEMO DATA'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    minHeight: 25,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 8,
  },
  online: { backgroundColor: colors.primarySoft },
  checking: { backgroundColor: colors.accentSoft },
  offline: { backgroundColor: '#F9E9E5' },
  dot: { fontSize: 7 },
  dotOnline: { color: colors.success },
  dotChecking: { color: colors.warning },
  dotOffline: { color: colors.error },
  text: {
    color: colors.text,
    fontSize: 7,
    fontWeight: '800',
    letterSpacing: 0.55,
  },
  separator: { color: colors.textMuted, fontSize: 11 },
});
