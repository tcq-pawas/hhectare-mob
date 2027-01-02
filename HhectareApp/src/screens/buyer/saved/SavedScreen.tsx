import { usePreferences } from '../../../context/Preferences';
import { useStyles } from '../../../theme/useStyles';
import { MarketplaceScreen as Screen } from '../../../components/ui/Screen';
import React from 'react';
import { Text } from 'react-native';
import { useMarketplace } from '../../../context/MarketplaceContext';
import { AppRoute } from '../../../navigation/routes';
import { EmptyState, PropertyCard } from '../../../components/ui';
import { PageHeader } from '../../../components/layout/PageHeader';
import { styles as baseStyles } from './SavedScreen.styles';

export function SavedScreen({
  openProperty,
  navigate,
}: {
  openProperty: (id: string) => void;
  navigate: (route: AppRoute) => void;
}) {
  const { t } = usePreferences();
  const styles = useStyles(baseStyles);
  const { properties, savedIds, toggleSaved } = useMarketplace();
  const saved = properties.filter(item => savedIds.includes(item.id));
  return (
    <Screen contentStyle={styles.content}>
      <PageHeader title={t('Saved places')} />
      <Text style={styles.intro}>
        {t('Keep the places that stay with you.')}
      </Text>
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
          icon="heart"
          title={t('Your saved places live here')}
          subtitle={t(
            'Tap the heart on any land listing that feels like a possibility.',
          )}
          action={t('Explore land')}
          onAction={() => navigate('Search')}
        />
      )}
    </Screen>
  );
}
