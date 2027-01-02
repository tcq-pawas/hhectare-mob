import { useMarketplace } from '../../context/MarketplaceContext';
import { usePreferences } from '../../context/Preferences';
import { useStyles } from '../../theme/useStyles';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { AppRoute } from '../../navigation/routes';
import { LineIcon } from '../ui/LineIcon';
import { styles as localStyles } from './HomeHeader.styles';

export function HomeHeader({
  navigate,
}: {
  navigate: (route: AppRoute) => void;
}) {
  const { t } = usePreferences();
  const { notificationsRead } = useMarketplace();
  const s = useStyles(localStyles);
  return (
    <View style={s.header}>
      <Text style={s.brand}>Hhectare</Text>
      <Pressable
        accessibilityLabel={t('Notifications')}
        accessibilityRole="button"
        style={s.bell}
        onPress={() => navigate('Notifications')}
      >
        <LineIcon name="bell" size={22} />
        {!notificationsRead && <View style={s.dot} />}
      </Pressable>
    </View>
  );
}
