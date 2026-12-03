import React from 'react';
import { TextInput, View } from 'react-native';
import { LineIcon } from './LineIcon';
import { styles } from './SearchField.styles';

export function SearchField({
  value,
  onChangeText,
  onSubmitEditing,
  placeholder = 'Try “land near Pune”',
}: {
  value: string;
  onChangeText: (text: string) => void;
  onSubmitEditing?: () => void;
  placeholder?: string;
}) {
  return (
    <View style={styles.search}>
      <LineIcon name="search" size={17} color="#0F3D2E" strokeWidth={1.7} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmitEditing}
        placeholder={placeholder}
        placeholderTextColor="#87918B"
        returnKeyType="search"
        style={styles.searchInput}
      />
    </View>
  );
}
