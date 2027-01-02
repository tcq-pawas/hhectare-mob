import { usePreferences } from '../../context/Preferences';
import { useStyles } from '../../theme/useStyles';
import React from 'react';
import { Text, TextInput, View } from 'react-native';
import { styles as baseStyles } from './Field.styles';

export function Field({
  label,
  placeholder,
  value,
  onChangeText,
  multiline = false,
  keyboardType,
  right,
}: {
  label: string;
  placeholder?: string;
  value: string;
  onChangeText: (value: string) => void;
  multiline?: boolean;
  keyboardType?: 'default' | 'numeric' | 'email-address' | 'phone-pad';
  right?: React.ReactNode;
}) {
  const { t } = usePreferences();
  const styles = useStyles(baseStyles);
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{t(label)}</Text>
      <View style={[styles.fieldBox, multiline && styles.fieldMultiline]}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#939B96"
          multiline={multiline}
          keyboardType={keyboardType}
          style={[styles.fieldInput, multiline && styles.multilineInput]}
        />
        {right}
      </View>
    </View>
  );
}
