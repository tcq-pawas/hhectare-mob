import { useStyles } from '../../theme/useStyles';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { styles as baseStyles } from './SectionHeading.styles';

export function SectionHeading({
  eyebrow,
  title,
  action,
  onAction,
  compact = false,
}: {
  eyebrow?: string;
  title: string;
  action?: string;
  onAction?: () => void;
  compact?: boolean;
}) {
  const styles = useStyles(baseStyles);
  return (
    <View style={[styles.sectionHead, compact && styles.sectionHeadCompact]}>
      {
        <View>
          {eyebrow && (
            <Text style={styles.eyebrow}>{eyebrow.toUpperCase()}</Text>
          )}
          <Text style={styles.sectionTitle}>{title}</Text>
        </View>
      }
      {action && (
        <Pressable onPress={onAction} hitSlop={10}>
          <Text style={styles.sectionAction}>{action} ↗</Text>
        </Pressable>
      )}
    </View>
  );
}
