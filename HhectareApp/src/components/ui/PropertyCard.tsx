import React from 'react';
import {
  Image,
  ImageBackground,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { Property } from '../../types';
import { styles } from './PropertyCard.styles';
import { formatPrice } from './formatPrice';

export function PropertyCard({
  property,
  saved,
  onPress,
  onSave,
  horizontal = false,
}: {
  property: Property;
  saved: boolean;
  onPress: () => void;
  onSave: () => void;
  horizontal?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.propertyCard, horizontal && styles.propertyCardHorizontal]}
    >
      <View
        style={[
          styles.propertyImageWrap,
          horizontal && styles.propertyImageWrapHorizontal,
        ]}
      >
        <Image source={{ uri: property.image }} style={styles.propertyImage} />
        <View style={styles.imageTopRow}>
          <View style={styles.categoryTag}>
            <Text style={styles.categoryTagText}>{property.category}</Text>
          </View>
          <Pressable
            onPress={e => {
              e.stopPropagation();
              onSave();
            }}
            style={styles.bookmark}
          >
            <Text style={[styles.bookmarkText, saved && styles.bookmarkSaved]}>
              {saved ? '♥' : '♡'}
            </Text>
          </Pressable>
        </View>
        {property.verified && (
          <View style={styles.verified}>
            <Text style={styles.verifiedText}>✓ VERIFIED LAND</Text>
          </View>
        )}
      </View>
      <View style={styles.propertyInfo}>
        <View style={styles.propertyTitleRow}>
          <Text style={styles.propertyTitle} numberOfLines={1}>
            {property.title}
          </Text>
          <Text style={styles.propertyArrow}>↗</Text>
        </View>
        <Text style={styles.locationLine}>
          ⌖ {property.location} · {property.area}
        </Text>
        <View style={styles.priceRow}>
          <Text style={styles.price}>{formatPrice(property.price)}</Text>
          <Text style={styles.viewLink}>VIEW DETAILS</Text>
        </View>
      </View>
    </Pressable>
  );
}
