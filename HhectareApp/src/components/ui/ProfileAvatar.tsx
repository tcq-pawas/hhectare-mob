import { usePreferences } from '../../context/Preferences';
import { useStyles } from '../../theme/useStyles';
import React, { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { LineIcon } from './LineIcon';
import { colors } from '../../theme';

export function ProfileAvatar({
  uri,
  size = 62,
}: {
  uri?: string;
  size?: number;
}) {
  const { t } = usePreferences();
  const styles = useStyles(baseStyles);
  const [failed, setFailed] = useState<string>();
  return (
    <View
      style={[
        styles.circle,
        { width: size, height: size, borderRadius: size / 2 },
      ]}
    >
      {uri && uri !== failed ? (
        <Image
          accessibilityLabel={t('Profile photo')}
          source={{ uri }}
          resizeMode="cover"
          onError={() => setFailed(uri)}
          style={styles.photo}
        />
      ) : (
        <View accessible accessibilityLabel={t('Default profile icon')}>
          <LineIcon
            name="profile"
            size={Math.round(size * 0.52)}
            color="#10382A"
          />
        </View>
      )}
    </View>
  );
}
const baseStyles = StyleSheet.create({
  circle: {
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  photo: { width: '100%', height: '100%' },
});
