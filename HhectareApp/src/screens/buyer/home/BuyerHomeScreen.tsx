import { filterProperties } from '../search/filterProperties';
import { HomeCarousel } from './HomeCarousel';
import { PriceRange } from '../search/priceRange';
import React, { useMemo } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { ListingNotice } from '../shared/ListingNotice';
import { useMarketplace } from '../../../context/MarketplaceContext';
import { AppRoute } from '../../../navigation/routes';
import {
  CategoryChip,
  PropertyCard,
  Screen,
  SearchField,
  SectionHeading,
} from '../../../components/ui';
import { styles } from './BuyerHomeScreen.styles';
import { LineIcon } from '../../../components/ui/LineIcon';

const categories = ['All Land', 'Agricultural', 'Residential', 'Farm'];

export function BuyerHomeScreen({
  navigate,
  openProperty,
  isAuthenticated,
  userName,
  onLogin,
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
  isAuthenticated: boolean;
  userName?: string;
  onLogin: () => void;
  search: string;
  onSearch: (value: string) => void;
  category: string;
  onCategory: (value: string) => void;
  onToggleSave: (id: string) => void;
  priceRange: PriceRange;
  verifiedOnly: boolean;
  sort: string;
}) {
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
      <View style={styles.header}>
        <View style={styles.brand}>
          <View style={styles.monogram}>
            <Text style={styles.monogramText}>H</Text>
          </View>
          <View style={styles.brandCopy}>
            <Text style={styles.brandTitle}>Hhectare</Text>
            <Text style={styles.brandQuote}>“A place to grow.”</Text>
          </View>
        </View>
        <View style={styles.headerActions}>
          {!isAuthenticated ? (
            <Pressable
              onPress={onLogin}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.loginButton,
                pressed && styles.pressed,
              ]}
            >
              <LineIcon name="login" size={18} strokeWidth={2} />
              <Text style={styles.loginText}>Login</Text>
            </Pressable>
          ) : (
            <Pressable
              onPress={() => navigate('Profile')}
              accessibilityRole="button"
              accessibilityLabel={`Signed in as ${userName || 'User'}`}
              style={({ pressed }) => [
                styles.userChip,
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.userAvatar}>
                <Text style={styles.userAvatarText}>
                  {userName?.trim()?.[0]?.toUpperCase() || 'H'}
                </Text>
              </View>
              <Text style={styles.userChipName} numberOfLines={1}>
                {userName?.trim() || 'Account'}
              </Text>
            </Pressable>
          )}
          <Pressable
            onPress={() => navigate('Notifications')}
            accessibilityRole="button"
            accessibilityLabel="Notifications"
            style={({ pressed }) => [
              styles.notificationButton,
              pressed && styles.pressed,
            ]}
          >
            <LineIcon name="bell" size={19} strokeWidth={1.8} />
          </Pressable>
        </View>
      </View>

      {!!userName && (
        <Text style={styles.greeting} numberOfLines={1}>
          Hello, {userName.trim().split(/\s+/)[0]}!
        </Text>
      )}
      <HomeCarousel />
      <View style={styles.searchRow}>
        <SearchField
          value={search}
          onChangeText={onSearch}
          compact
          placeholder="Search land by location..."
        />
      </View>

      <ScrollView
        horizontal
        nestedScrollEnabled
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categories}
      >
        {categories.map(label => (
          <CategoryChip
            key={label}
            label={label}
            compact
            selected={category === label}
            onPress={() => onCategory(label)}
          />
        ))}
      </ScrollView>

      <SectionHeading title="Recommended For You" compact />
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
        <Text style={styles.noResults}>No land found. Try another search.</Text>
      )}
    </Screen>
  );
}
