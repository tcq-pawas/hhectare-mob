import { useStyles } from '../../theme/useStyles';
import React from 'react';
import { useMarketplace } from '../../context/MarketplaceContext';
import { RefreshControl, ScrollView, View } from 'react-native';
import { styles as baseStyles } from './Screen.styles';

export function Screen({
  children,
  scroll = true,
  contentStyle,
  refreshControl,
}: React.PropsWithChildren<{
  refreshControl?: React.ReactElement;
  scroll?: boolean;
  contentStyle?: object;
}>) {
  const styles = useStyles(baseStyles);
  if (!scroll)
    return <View style={[styles.screen, contentStyle]}>{children}</View>;
  return (
    <ScrollView
      refreshControl={refreshControl}
      style={styles.screen}
      contentContainerStyle={[styles.screenContent, contentStyle]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  );
}

export function MarketplaceScreen(props: React.ComponentProps<typeof Screen>) {
  const { refreshing, reloadProperties } = useMarketplace();
  return (
    <Screen
      {...props}
      refreshControl={
        <RefreshControl
          refreshing={!!refreshing}
          onRefresh={reloadProperties}
          colors={['#1F6347']}
          tintColor="#C9A24B"
        />
      }
    />
  );
}
