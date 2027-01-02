import { useStyles } from '../../theme/useStyles';
import React from 'react';
import { ActivityIndicator, Pressable, Text } from 'react-native';
import { styles as baseStyles } from './PrimaryButton.styles';

export function PrimaryButton({
  title,
  onPress,
  tone = 'green',
  outline = false,
  small = false,
  disabled = false,
  loading = false,
  style,
}: {
  title: string;
  onPress: () => void;
  tone?: 'green' | 'gold';
  outline?: boolean;
  small?: boolean;
  disabled?: boolean;
  loading?: boolean;
  style?: object;
}) {
  const styles = useStyles(baseStyles);
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      style={({ pressed }) => [
        styles.button,
        small && styles.buttonSmall,
        tone === 'gold' ? styles.buttonGold : styles.buttonGreen,
        outline && styles.buttonOutline,
        pressed && styles.pressed,
        disabled && { opacity: 0.55 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color="#fff" />
      ) : (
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
      )}
    </Pressable>
  );
}
