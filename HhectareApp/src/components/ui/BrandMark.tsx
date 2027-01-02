import { usePreferences } from '../../context/Preferences';
import { useStyles } from '../../theme/useStyles';
import React from 'react';
import { Text, View } from 'react-native';
import { styles as baseStyles } from './BrandMark.styles';

export function BrandMark({
  light = false,
  compact = false,
}: {
  light?: boolean;
  compact?: boolean;
}) {
  const { t } = usePreferences();
  const styles = useStyles(baseStyles);
  return (
    <View style={styles.brandRow}>
      <View style={[styles.brandIcon, light && styles.brandIconLight]}>
        <Text style={styles.brandGlyph}>H</Text>
      </View>
      <View>
        <Text
          style={[
            styles.brandName,
            light && styles.textWhite,
            compact && styles.brandNameSmall,
          ]}
        >
          hhectare
        </Text>
        {!compact && (
          <Text
            style={[styles.brandTagline, light && styles.brandTaglineLight]}
          >
            {t('LAND, WITH A LITTLE MORE MEANING')}
          </Text>
        )}
      </View>
    </View>
  );
}
