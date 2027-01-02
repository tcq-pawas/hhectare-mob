import { useStyles } from '../../../theme/useStyles';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
export function FieldLines() {
  const styles = useStyles(baseStyles);
  return (
    <View pointerEvents="none" style={styles.art}>
      <Svg width="100%" height="100%" viewBox="0 0 155 90">
        <Circle cx="111" cy="28" r="13" fill="#EBC570" />
        <Path d="M0 65 Q36 22 82 42 T155 30 V90 H0Z" fill="#245C45" />
        <Path d="M0 78 Q48 42 155 36 V90 H0Z" fill="#347355" />
        {[0, 1, 2, 3, 4, 5, 6, 7].map(i => (
          <Path
            key={i}
            d={
              'M' +
              (i * 23 - 20) +
              ' 89 Q' +
              (50 + i * 10) +
              ' 50 159 ' +
              (35 + i * 4)
            }
            stroke="#78A47F"
            fill="none"
            strokeWidth={1.2}
          />
        ))}
      </Svg>
    </View>
  );
}
const baseStyles = StyleSheet.create({
  art: { position: 'absolute', right: 0, top: 0, width: '41%', height: 90 },
});
