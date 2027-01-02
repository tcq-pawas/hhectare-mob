import { usePreferences } from '../../../context/Preferences';
import { useStyles, useForeground } from '../../../theme/useStyles';
import { MarketplaceScreen as Screen } from '../../../components/ui/Screen';
import { Play, ImageOff } from 'lucide-react-native';
import { LineIcon } from '../../../components/ui/LineIcon';
import React, { useState } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { useMarketplace } from '../../../context/MarketplaceContext';
import { colors } from '../../../theme';
import { AppRoute } from '../../../navigation/routes';
import {
  CategoryChip,
  EmptyState,
  StatusPill,
  formatPrice,
} from '../../../components/ui';
import { PageHeader } from '../../../components/layout/PageHeader';
import { styles as baseStyles } from './ListingsScreen.styles';

export function ListingsScreen({
  navigate,
  onSelectProperty,
}: {
  navigate: (route: AppRoute) => void;
  onSelectProperty: (id: string) => void;
}) {
  const { t } = usePreferences();
  const styles = useStyles(baseStyles);
  const ink = useForeground();
  const { properties } = useMarketplace();
  const [filter, setFilter] = useState('All');
  const rows = properties.filter(
    item => filter === 'All' || item.status === filter,
  );
  return (
    <Screen contentStyle={styles.content}>
      <PageHeader
        title={t('Your listings')}
        action={t('Add land')}
        actionIcon="plus"
        onAction={() => navigate('AddLand')}
      />
      <Text style={styles.subtitle}>
        {t('Your places, as they appear to the world.')}
      </Text>
      <View style={styles.filters}>
        {['All', 'Active', 'Pending', 'Draft'].map(value => (
          <CategoryChip
            key={value}
            label={value}
            selected={filter === value}
            onPress={() => setFilter(value)}
          />
        ))}
      </View>
      {rows.length ? (
        rows.map(item => (
          <Pressable
            key={item.id}
            onPress={() => {
              onSelectProperty(item.id);
              navigate('ListingDetails');
            }}
            style={styles.row}
          >
            {item.image ? (
              <Image source={{ uri: item.image }} style={styles.image} />
            ) : (
              <View style={[styles.image, styles.mediaFallback]}>
                {item.media?.some(m => m.type === 'video') ? (
                  <Play color="white" />
                ) : (
                  <ImageOff color="white" />
                )}
              </View>
            )}
            <View style={styles.details}>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.meta}>
                {item.location} · {formatPrice(item.price, t)}
              </Text>
              <View style={styles.status}>
                <StatusPill status={item.status} />
              </View>
            </View>
            <LineIcon name="next" size={18} color={ink(colors.primary)} />
          </Pressable>
        ))
      ) : (
        <EmptyState
          icon="listings"
          title={t('No listings here yet')}
          subtitle={t('Start with a place you believe in.')}
          action={t('Add your land')}
          onAction={() => navigate('AddLand')}
        />
      )}
    </Screen>
  );
}
