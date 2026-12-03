import React from 'react';
import {
  Image,
  ImageBackground,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { Property } from '../../types';
import { styles } from './PrimaryButton.styles';

export function PrimaryButton({
  title,
  onPress,
  tone = 'green',
  outline = false,
  small = false,
  style,
}: {
  title: string;
  onPress: () => void;
  tone?: 'green' | 'gold';
  outline?: boolean;
  small?: boolean;
  style?: object;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        small && styles.buttonSmall,
        tone === 'gold' ? styles.buttonGold : styles.buttonGreen,
        outline && styles.buttonOutline,
        pressed && styles.pressed,
        style,
      ]}
    >
      <Text
        style={[
          styles.buttonText,
          tone === 'gold' && styles.buttonTextGold,
          outline && styles.buttonTextOutline,
          small && styles.buttonTextSmall,
        ]}
      >
        {title}
      </Text>
    </Pressable>
  );
}
