import { usePreferences } from '../../context/Preferences';
import { useStyles, useForeground } from '../../theme/useStyles';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BrandMark } from '../ui';
import { LineIcon, type LineIconName } from '../ui/LineIcon';
import { colors } from '../../theme';

export function PageHeader({
  title,
  onBack,
  action,
  actionIcon,
  actionLabel,
  onAction,
}: {
  title: string;
  onBack?: () => void;
  action?: string;
  actionIcon?: LineIconName;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const { t } = usePreferences();
  const styles = useStyles(baseStyles);
  const ink = useForeground();
  return (
    <View style={styles.row}>
      {onBack ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('Back')}
          onPress={onBack}
          style={styles.back}
        >
          <LineIcon name="back" size={23} color={ink(colors.primary)} />
        </Pressable>
      ) : (
        <BrandMark compact />
      )}
      <Text style={styles.title}>{title}</Text>
      {action || actionIcon ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={actionLabel ?? action}
          onPress={onAction}
          style={styles.action}
        >
          {actionIcon && (
            <LineIcon
              name={actionIcon}
              size={action ? 16 : 21}
              color={ink(colors.primary)}
            />
          )}
          {action && <Text style={styles.actionText}>{action}</Text>}
        </Pressable>
      ) : (
        <View style={styles.spacer} />
      )}
    </View>
  );
}

const baseStyles = StyleSheet.create({
  row: {
    minHeight: 49,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  back: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: '#fff',
  },
  title: {
    flex: 1,
    textAlign: 'center',
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
  },
  action: {
    minWidth: 44,
    minHeight: 44,
    flexDirection: 'row',
    gap: 4,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  actionText: { color: colors.primaryLight, fontSize: 10, fontWeight: '800' },
  spacer: { width: 44 },
});
