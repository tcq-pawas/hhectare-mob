import { useStyles } from '../../theme/useStyles';
import React from 'react';
import { TextInput, View } from 'react-native';
import { LineIcon } from './LineIcon';
import { styles as baseStyles } from './SearchField.styles';

export function SearchField({
  value,
  onChangeText,
  onSubmitEditing,
  compact = false,
  placeholder = 'Try “land near Pune”',
}: {
  value: string;
  onChangeText: (text: string) => void;
  onSubmitEditing?: () => void;
  compact?: boolean;
  placeholder?: string;
}) {
  const styles = useStyles(baseStyles);
  return (
    <View style={[styles.search, compact && styles.searchCompact]}>
      <LineIcon
        name="search"
        size={compact ? 14 : 17}
        color="#0F3D2E"
        strokeWidth={1.7}
      />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmitEditing}
        placeholder={placeholder}
        placeholderTextColor="#87918B"
        returnKeyType="search"
        style={[styles.searchInput, compact && styles.searchInputCompact]}
      />
    </View>
  );
}
