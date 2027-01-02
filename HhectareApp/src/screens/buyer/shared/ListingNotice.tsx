import { usePreferences } from '../../../context/Preferences';
import { useStyles, useForeground } from '../../../theme/useStyles';
import React from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { useMarketplace } from '../../../context/MarketplaceContext';
import { colors } from '../../../theme';
import { styles as baseStyles } from '../home/BuyerHomeScreen.styles';

export function ListingNotice() {
  const { t } = usePreferences();
  const styles = useStyles(baseStyles);
  const ink = useForeground();
  const { propertiesLoading, propertiesError, reloadProperties } =
    useMarketplace();
  if (propertiesLoading) {
    return (
      <ActivityIndicator
        style={styles.propertyLoading}
        color={ink(colors.primary)}
      />
    );
  }
  if (!propertiesError) return null;
  return (
    <View style={styles.propertyErrorWrap}>
      <Text accessibilityLiveRegion="polite" style={styles.propertyError}>
        {t(propertiesError)}
      </Text>
      <Pressable
        onPress={reloadProperties}
        accessibilityRole="button"
        style={styles.retryButton}
      >
        <Text style={styles.retryText}>{t('Try again')}</Text>
      </Pressable>
    </View>
  );
}
