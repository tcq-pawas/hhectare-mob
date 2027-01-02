import { useStyles, useForeground } from '../../theme/useStyles';
import React from 'react';
import { Text, View } from 'react-native';
import { LineIcon, type LineIconName } from './LineIcon';
import { colors } from '../../theme';
import { styles as baseStyles } from './EmptyState.styles';
import { PrimaryButton } from './PrimaryButton';

export function EmptyState({
  icon,
  title,
  subtitle,
  action,
  onAction,
}: {
  icon: LineIconName;
  title: string;
  subtitle: string;
  action?: string;
  onAction?: () => void;
}) {
  const styles = useStyles(baseStyles);
  const ink = useForeground();
  return (
    <View style={styles.emptyState}>
      <View style={styles.emptyIcon}>
        <LineIcon
          name={icon}
          size={40}
          strokeWidth={1.7}
          color={ink(colors.primary)}
        />
      </View>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyText}>{subtitle}</Text>
      {action && onAction && (
        <PrimaryButton
          title={action}
          onPress={onAction}
          style={styles.emptyButton}
        />
      )}
    </View>
  );
}
