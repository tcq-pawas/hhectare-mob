import { usePreferences } from '../../context/Preferences';
import { useStyles } from '../../theme/useStyles';
import React from 'react';
import { Pressable, Text } from 'react-native';
import { styles as baseStyles } from './CategoryChip.styles';

export function CategoryChip({
  label,
  selected,
  onPress,
  compact = false,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  compact?: boolean;
}) {
  const { t } = usePreferences();
  const styles = useStyles(baseStyles);
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        compact && styles.chipCompact,
        selected && styles.chipSelected,
      ]}
    >
      <Text
        style={[
          styles.chipText,
          compact && styles.chipTextCompact,
          selected && styles.chipTextSelected,
        ]}
      >
        {t(label)}
      </Text>
    </Pressable>
  );
}
