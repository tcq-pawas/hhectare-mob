import { usePreferences } from '../../../context/Preferences';
import { useStyles, useForeground } from '../../../theme/useStyles';
import { MarketplaceScreen as Screen } from '../../../components/ui/Screen';
import { browseCategories, filterProperties } from './filterProperties';
import { PriceRange } from './priceRange';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { SlidersHorizontal } from 'lucide-react-native';
import { ListingNotice } from '../shared/ListingNotice';
import { useMarketplace } from '../../../context/MarketplaceContext';
import { colors } from '../../../theme';
import { AppRoute } from '../../../navigation/routes';
import {
  CategoryChip,
  EmptyState,
  PropertyCard,
  SearchField,
} from '../../../components/ui';
import { PageHeader } from '../../../components/layout/PageHeader';
import { styles as baseStyles } from './SearchResultsScreen.styles';

export function SearchResultsScreen({
  search,
  onSearch,
  category,
  onCategory,
  onClearFilters,
  onOpenFilters,
  onOpenProperty,
  navigate,
  priceRange,
  verifiedOnly,
  sort,
  onToggleSave,
}: {
  search: string;
  onSearch: (text: string) => void;
  category: string;
  onCategory: (value: string) => void;
  onClearFilters: () => void;
  onOpenFilters: () => void;
  onOpenProperty: (id: string) => void;
  navigate: (route: AppRoute) => void;
  priceRange: PriceRange;
  verifiedOnly: boolean;
  sort: string;
  onToggleSave: (id: string) => void;
}) {
  const { t } = usePreferences();
  const styles = useStyles(baseStyles);
  const ink = useForeground();
  const { properties, savedIds, propertiesError, propertiesLoading } =
    useMarketplace();
  const visible = filterProperties(properties, {
    search,
    category,
    verifiedOnly,
    sort,
    priceRange,
  });
  return (
    <Screen contentStyle={styles.content}>
      <PageHeader
        title={t('Find your place')}
        onBack={() => navigate('BuyerHome')}
      />
      <Text style={styles.heading}>{t('Good land, in good places.')}</Text>
      <SearchField
        value={search}
        onChangeText={onSearch}
        placeholder={t('Location, land type or keyword')}
      />
      <View style={styles.rail}>
        {browseCategories.map(item => (
          <CategoryChip
            key={item}
            label={item === 'All' ? t('All land') : item}
            selected={category === item}
            onPress={() => onCategory(item)}
          />
        ))}
      </View>
      <View style={styles.toolbar}>
        <Text style={styles.count}>
          {visible.length} {t('thoughtful finds')}
        </Text>
        <Pressable style={styles.filter} onPress={onOpenFilters}>
          <SlidersHorizontal
            size={15}
            color={ink(colors.primary)}
            strokeWidth={2}
          />
          <Text style={styles.filterText}>{t('Filter & sort')}</Text>
        </Pressable>
      </View>
      <ListingNotice />
      {visible.length ? (
        visible.map(item => (
          <PropertyCard
            key={item.id}
            property={item}
            saved={savedIds.includes(item.id)}
            onPress={() => onOpenProperty(item.id)}
            onSave={() => onToggleSave(item.id)}
          />
        ))
      ) : propertiesLoading ||
        (propertiesError && !properties.length) ? null : (
        <EmptyState
          icon="search"
          title={t('No land found just yet')}
          subtitle={t('Try a different location, type or filter.')}
          action={t('Clear search & filters')}
          onAction={onClearFilters}
        />
      )}
    </Screen>
  );
}
