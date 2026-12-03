import React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { colors } from '../../theme';

export function SplashScreen() {
  return (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.background,
      }}
    >
      <View
        style={{
          width: 62,
          height: 62,
          borderRadius: 19,
          backgroundColor: colors.primary,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Text style={{ color: '#fff', fontFamily: 'Georgia', fontSize: 38 }}>
          H
        </Text>
      </View>
      <Text
        style={{
          color: colors.primary,
          fontSize: 21,
          fontWeight: '800',
          marginTop: 13,
        }}
      >
        Hhectare
      </Text>
      <ActivityIndicator
        color={colors.primaryLight}
        style={{ marginTop: 24 }}
      />
    </View>
  );
}
