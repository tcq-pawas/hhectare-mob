import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useMarketplace } from '../../context/MarketplaceContext';
import { colors } from '../../theme';
import { AppRoute } from '../../navigation/routes';
import {
  CategoryChip,
  EmptyState,
  PropertyCard,
  Screen,
  SearchField,
} from '../../components/ui';
import { PageHeader } from '../../components/PageHeader';
import { styles } from './SearchResultsScreen.styles';

export function SearchResultsScreen({
  search,
  onSearch,
  category,
  onCategory,
  onOpenFilters,
  onOpenProperty,
  navigate,
  verifiedOnly,
  sort,
  onToggleSave,
}: {
  search: string;
  onSearch: (text: string) => void;
  category: string;
  onCategory: (value: string) => void;
  onOpenFilters: () => void;
  onOpenProperty: (id: string) => void;
  navigate: (route: AppRoute) => void;
  verifiedOnly: boolean;
  sort: string;
  onToggleSave: (id: string) => void;
}) {
  const { properties, savedIds } = useMarketplace();
  let visible = properties.filter(
    item =>
      `${item.title} ${item.location} ${item.category}`
        .toLowerCase()
        .includes(search.toLowerCase()) &&
      (category === 'All' || item.category === category) &&
      (!verifiedOnly || item.verified),
  );
  if (sort === 'Price: low to high')
    visible = [...visible].sort((a, b) => a.price - b.price);
  if (sort === 'Price: high to low')
    visible = [...visible].sort((a, b) => b.price - a.price);
  return (
    <Screen contentStyle={styles.content}>
      <PageHeader
        title="Find your place"
        onBack={() => navigate('BuyerHome')}
      />
      <Text style={styles.heading}>Good land, in good places.</Text>
      <SearchField
        value={search}
        onChangeText={onSearch}
        placeholder="Location, land type or keyword"
      />
      <View style={styles.rail}>
        {['All', 'Agricultural', 'Residential', 'Commercial', 'Farmhouse'].map(
          item => (
            <CategoryChip
              key={item}
              label={item === 'All' ? 'All land' : item}
              selected={category === item}
              onPress={() => onCategory(item)}
            />
          ),
        )}
      </View>
      <View style={styles.toolbar}>
        <Text style={styles.count}>{visible.length} thoughtful finds</Text>
        <Pressable style={styles.filter} onPress={onOpenFilters}>
          <Text style={styles.filterText}>☷ Filter & sort</Text>
        </Pressable>
      </View>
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
      ) : (
        <EmptyState
          icon="⌕"
          title="No land found just yet"
          subtitle="Try a different location, type or filter."
          action="Clear search"
          onAction={() => {
            onSearch('');
            onCategory('All');
          }}
        />
      )}
    </Screen>
  );
}
