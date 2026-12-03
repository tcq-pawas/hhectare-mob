import React, { useMemo, useState } from 'react';
import {
  ImageBackground,
  Pressable,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useMarketplace } from '../../context/MarketplaceContext';
import { AppRoute } from '../../navigation/routes';
import {
  CategoryChip,
  PropertyCard,
  Screen,
  SearchField,
  SectionHeading,
} from '../../components/ui';
import { styles } from './BuyerHomeScreen.styles';
import { LineIcon } from '../../components/ui/LineIcon';

const slides = [
  {
    eyebrow: '01 • VERIFIED PLOTS',
    title: 'Discover, Buy and Sell Land with Confidence.',
    image:
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1100&auto=format&fit=crop&q=85',
  },
  {
    eyebrow: '02 • CLEAR TITLES',
    title: 'Direct Owner & Road-Access Details.',
    image:
      'https://images.unsplash.com/photo-1473448912268-2022ce9509d8?w=1100&auto=format&fit=crop&q=85',
  },
  {
    eyebrow: '03 • INSTANT ENQUIRY',
    title: 'Save Plots & Connect Anytime.',
    image:
      'https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=1100&auto=format&fit=crop&q=85',
  },
];

const categories = ['All Land', 'Agricultural', 'Residential', 'Farm'];

function categoryValue(label: string) {
  if (label === 'All Land') return 'All';
  if (label === 'Farm') return 'Farmhouse';
  return label;
}

export function BuyerHomeScreen({
  navigate,
  openProperty,
  isAuthenticated,
  onLogin,
  search,
  onSearch,
  category,
  onCategory,
  onToggleSave,
  verifiedOnly,
  sort,
}: {
  navigate: (route: AppRoute) => void;
  openProperty: (id: string) => void;
  isAuthenticated: boolean;
  onLogin: () => void;
  search: string;
  onSearch: (value: string) => void;
  category: string;
  onCategory: (value: string) => void;
  onToggleSave: (id: string) => void;
  verifiedOnly: boolean;
  sort: string;
}) {
  const { width } = useWindowDimensions();
  const { properties, savedIds } = useMarketplace();
  const [activeSlide, setActiveSlide] = useState(0);
  const visibleProperties = useMemo(() => {
    let results = properties.filter(property => {
      const matchesSearch =
        `${property.title} ${property.location} ${property.category}`
          .toLowerCase()
          .includes(search.trim().toLowerCase());
      const selectedCategory = categoryValue(category);
      const matchesCategory =
        selectedCategory === 'All' || property.category === selectedCategory;
      return (
        matchesSearch && matchesCategory && (!verifiedOnly || property.verified)
      );
    });
    if (sort === 'Price: low to high') {
      results = [...results].sort((a, b) => a.price - b.price);
    } else if (sort === 'Price: high to low') {
      results = [...results].sort((a, b) => b.price - a.price);
    }
    return results;
  }, [properties, search, category, verifiedOnly, sort]);

  return (
    <Screen contentStyle={styles.content}>
      <View style={styles.header}>
        <View style={styles.brand}>
          <View style={styles.monogram}>
            <Text style={styles.monogramText}>H</Text>
          </View>
          <View style={styles.brandCopy}>
            <Text style={styles.brandTitle}>Hhectare</Text>
            <Text style={styles.location}>Pune &amp; Lonavala</Text>
          </View>
        </View>
        <View style={styles.headerActions}>
          {!isAuthenticated && (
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

      <View style={styles.carousel}>
        <ScrollView
          horizontal
          pagingEnabled
          nestedScrollEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={event => {
            const index = Math.round(event.nativeEvent.contentOffset.x / width);
            setActiveSlide(Math.min(index, slides.length - 1));
          }}
        >
          {slides.map(slide => (
            <ImageBackground
              key={slide.eyebrow}
              source={{ uri: slide.image }}
              style={[styles.slide, { width }]}
              imageStyle={styles.slideImage}
              resizeMode="cover"
            >
              <View style={styles.slideShade} />
              <View style={styles.slideContent}>
                <Text style={styles.slideEyebrow}>{slide.eyebrow}</Text>
                <Text style={styles.slideTitle}>{slide.title}</Text>
                <View style={styles.slideRule} />
                <Text style={styles.slideBrand}>
                  LAND, WITH A LITTLE MORE MEANING
                </Text>
              </View>
            </ImageBackground>
          ))}
        </ScrollView>
      </View>

      <View style={styles.carouselFooter}>
        <View style={styles.dots}>
          {slides.map((slide, index) => (
            <View
              key={slide.eyebrow}
              style={[styles.dot, activeSlide === index && styles.activeDot]}
            />
          ))}
        </View>
        <Text style={styles.scrollCue}>Scroll down to explore ↓</Text>
      </View>

      <View style={styles.searchRow}>
        <SearchField
          value={search}
          onChangeText={onSearch}
          placeholder="Search land by location..."
        />
        <Pressable
          onPress={() => navigate('Filters')}
          accessibilityRole="button"
          accessibilityLabel="Open filters"
          style={styles.filterButton}
        >
          <LineIcon name="sliders" size={18} color="#fff" strokeWidth={1.8} />
        </Pressable>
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
            selected={category === label}
            onPress={() => onCategory(label)}
          />
        ))}
      </ScrollView>

      <SectionHeading
        eyebrow="A FEW PLACES TO BEGIN"
        title="Recommended For You"
        action="See all"
        onAction={() => navigate('Search')}
      />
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
      ) : (
        <Text style={styles.noResults}>No land found. Try another search.</Text>
      )}
    </Screen>
  );
}
