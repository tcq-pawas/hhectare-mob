import { useStyles, useForeground } from '../../../theme/useStyles';
import { styles as baseStyles } from './SplashScreen.styles';
import React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { colors } from '../../../theme';

export function SplashScreen() {
  const styles = useStyles(baseStyles);
  const ink = useForeground();
  return (
    <View style={styles.container}>
      <View style={styles.logo}>
        <Text style={styles.initial}>H</Text>
      </View>
      <Text style={styles.name}>Hhectare</Text>
      <ActivityIndicator
        color={ink(colors.primaryLight)}
        style={styles.spinner}
      />
    </View>
  );
}
