import React, { useState } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { useMarketplace } from '../../context/MarketplaceContext';
import { colors } from '../../theme';
import { AppRoute } from '../../navigation/routes';
import {
  CategoryChip,
  EmptyState,
  Screen,
  StatusPill,
  formatPrice,
} from '../../components/ui';
import { PageHeader } from '../../components/PageHeader';
import { styles } from './ListingsScreen.styles';

export function ListingsScreen({
  navigate,
  onSelectProperty,
}: {
  navigate: (route: AppRoute) => void;
  onSelectProperty: (id: string) => void;
}) {
  const { properties } = useMarketplace();
  const [filter, setFilter] = useState('All');
  const rows = properties.filter(
    item => filter === 'All' || item.status === filter,
  );
  return (
    <Screen contentStyle={styles.content}>
      <PageHeader
        title="Your listings"
        action="＋ Add land"
        onAction={() => navigate('AddLand')}
      />
      <Text style={styles.subtitle}>
        Your places, as they appear to the world.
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
            <Image source={{ uri: item.image }} style={styles.image} />
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.meta}>
                {item.location} · {formatPrice(item.price)}
              </Text>
              <View style={{ alignSelf: 'flex-start', marginTop: 8 }}>
                <StatusPill status={item.status} />
              </View>
            </View>
            <Text style={styles.chevron}>›</Text>
          </Pressable>
        ))
      ) : (
        <EmptyState
          icon="▧"
          title="No listings here yet"
          subtitle="Start with a place you believe in."
          action="Add your land"
          onAction={() => navigate('AddLand')}
        />
      )}
    </Screen>
  );
}
