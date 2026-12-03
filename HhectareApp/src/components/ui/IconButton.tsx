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
import { styles } from './IconButton.styles';

export function IconButton({
  label,
  onPress,
  active = false,
}: {
  label: string;
  onPress: () => void;
  active?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={[styles.iconButton, active && styles.iconButtonActive]}
    >
      <Text
        style={[styles.iconButtonText, active && styles.iconButtonTextActive]}
      >
        {label}
      </Text>
    </Pressable>
  );
}
