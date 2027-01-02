import { usePreferences } from '../../../context/Preferences';
import { useStyles } from '../../../theme/useStyles';
import { MarketplaceScreen as Screen } from '../../../components/ui/Screen';
import {
  filterProperties,
  browseCategories,
  toHomeCategory,
} from '../search/filterProperties';
import { HomeHeader } from '../../../components/layout/HomeHeader';
import { SlidersHorizontal } from 'lucide-react-native';
import { colors } from '../../../theme';
import { FieldLines } from './FieldLines';
import { PriceRange } from '../search/priceRange';
import React, { useMemo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { ListingNotice } from '../shared/ListingNotice';
import { useMarketplace } from '../../../context/MarketplaceContext';
import { AppRoute } from '../../../navigation/routes';
import {
  CategoryChip,
  PropertyCard,
  SearchField,
} from '../../../components/ui';
import { styles as baseStyles } from './BuyerHomeScreen.styles';

const categories = browseCategories.map(toHomeCategory);

export function BuyerHomeScreen({
  navigate,
  openProperty,

  search,
  onSearch,
  category,
  onCategory,
  onToggleSave,
  priceRange,
  verifiedOnly,
  sort,
}: {
  navigate: (route: AppRoute) => void;
  openProperty: (id: string) => void;

  search: string;
  onSearch: (value: string) => void;
  category: string;
  onCategory: (value: string) => void;
  onToggleSave: (id: string) => void;
  priceRange: PriceRange;
  verifiedOnly: boolean;
  sort: string;
}) {
  const { t } = usePreferences();
  const styles = useStyles(baseStyles);
  const { properties, savedIds, propertiesLoading, propertiesError } =
    useMarketplace();

  const visibleProperties = useMemo(
    () =>
      filterProperties(properties, {
        search: search.trim(),
        category,
        verifiedOnly,
        sort,
        priceRange,
      }),
    [properties, search, category, verifiedOnly, sort, priceRange],
  );

  return (
    <Screen contentStyle={styles.content}>
      <HomeHeader navigate={navigate} />
      <View style={styles.panel}>
        <FieldLines />
        <Text style={styles.title} accessibilityRole="header">
          {t('Find your land')}
        </Text>
        <View style={styles.searchRow}>
          <SearchField
            value={search}
            onChangeText={onSearch}
            compact
            placeholder={t('Search by location or land type')}
            onSubmitEditing={() => navigate('Search')}
          />
          <Pressable
            style={styles.filters}
            accessibilityLabel={t('Filter and sort')}
            accessibilityRole="button"
            onPress={() => navigate('Filters')}
          >
            <SlidersHorizontal size={21} color={colors.primary} />
          </Pressable>
        </View>
      </View>
      <View style={styles.categories}>
        {categories.map(label => (
          <CategoryChip
            key={label}
            label={
              label === 'Farm'
                ? t('Farmhouse')
                : label === 'All Land'
                ? t('All land')
                : label
            }
            selected={category === label}
            onPress={() => onCategory(label)}
          />
        ))}
      </View>

      <View style={styles.results}>
        <Text style={styles.heading} accessibilityRole="header">
          {search.trim() ||
          category !== 'All Land' ||
          verifiedOnly ||
          sort !== 'Recommended' ||
          priceRange.min ||
          priceRange.max !== null
            ? t('Matching land')
            : t('Land for you')}
        </Text>
        {!propertiesLoading && (
          <Text style={styles.count}>
            {visibleProperties.length}{' '}
            {visibleProperties.length === 1 ? t('listing') : t('listings')}
          </Text>
        )}
      </View>
      <ListingNotice />
      {visibleProperties.length ? (
        visibleProperties.map(property => (
          <PropertyCard
            key={property.id}
            property={property}
            saved={savedIds.includes(property.id)}
            onPress={() => openProperty(property.id)}
            onSave={() => onToggleSave(property.id)}
          />
        ))
      ) : propertiesLoading ||
        (propertiesError && !properties.length) ? null : (
        <Text style={styles.noResults}>
          {t('No land found. Try another search.')}
        </Text>
      )}
    </Screen>
  );
}
