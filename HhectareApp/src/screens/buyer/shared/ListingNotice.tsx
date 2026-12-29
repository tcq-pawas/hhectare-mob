import React from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { useMarketplace } from '../../../context/MarketplaceContext';
import { colors } from '../../../theme';
import { styles } from '../home/BuyerHomeScreen.styles';

export function ListingNotice() {
  const { propertiesLoading, propertiesError, reloadProperties } =
    useMarketplace();
  if (propertiesLoading) {
    return (
      <ActivityIndicator
        style={styles.propertyLoading}
        color={colors.primary}
      />
    );
  }
  if (!propertiesError) return null;
  return (
    <View style={styles.propertyErrorWrap}>
      <Text accessibilityLiveRegion="polite" style={styles.propertyError}>
        {propertiesError}
      </Text>
      <Pressable
        onPress={reloadProperties}
        accessibilityRole="button"
        style={styles.retryButton}
      >
        <Text style={styles.retryText}>Try again</Text>
      </Pressable>
    </View>
  );
}
