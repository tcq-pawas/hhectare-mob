import React from 'react';
import { Text } from 'react-native';
import { useMarketplace } from '../../context/MarketplaceContext';
import { colors } from '../../theme';
import { AppRoute } from '../../navigation/routes';
import { EmptyState, PropertyCard, Screen } from '../../components/ui';
import { PageHeader } from '../../components/PageHeader';
import { styles } from './SavedScreen.styles';

export function SavedScreen({
  openProperty,
  navigate,
}: {
  openProperty: (id: string) => void;
  navigate: (route: AppRoute) => void;
}) {
  const { properties, savedIds, toggleSaved } = useMarketplace();
  const saved = properties.filter(item => savedIds.includes(item.id));
  return (
    <Screen contentStyle={styles.content}>
      <PageHeader title="Saved places" />
      <Text style={styles.intro}>Keep the places that stay with you.</Text>
      {saved.length ? (
        saved.map(item => (
          <PropertyCard
            key={item.id}
            property={item}
            saved
            onPress={() => openProperty(item.id)}
            onSave={() => toggleSaved(item.id)}
          />
        ))
      ) : (
        <EmptyState
          icon="♡"
          title="Your saved places live here"
          subtitle="Tap the heart on any land listing that feels like a possibility."
          action="Explore land"
          onAction={() => navigate('Search')}
        />
      )}
    </Screen>
  );
}
