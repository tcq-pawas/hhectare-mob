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
import { styles } from './PropertyHero.styles';
import { formatPrice } from './formatPrice';

export function PropertyHero({
  property,
  saved,
  onPress,
  onSave,
}: {
  property: Property;
  saved: boolean;
  onPress: () => void;
  onSave: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={styles.heroCard}>
      <ImageBackground
        source={{ uri: property.image }}
        resizeMode="cover"
        style={styles.heroImage}
        imageStyle={styles.heroImageRadius}
      >
        <View style={styles.heroShade} />
        <View style={styles.heroTop}>
          <Text style={styles.heroLabel}>✦ THE HHECTARE EDIT</Text>
          <Pressable
            onPress={e => {
              e.stopPropagation();
              onSave();
            }}
            style={styles.heroBookmark}
          >
            <Text style={[styles.bookmarkText, saved && styles.bookmarkSaved]}>
              {saved ? '♥' : '♡'}
            </Text>
          </Pressable>
        </View>
        <View style={styles.heroBottom}>
          <View style={styles.heroVerified}>
            <Text style={styles.heroVerifiedText}>✓ VERIFIED LISTING</Text>
          </View>
          <Text style={styles.heroTitle}>{property.title}</Text>
          <Text style={styles.heroLocation}>
            ⌖ {property.location} · {property.area}
          </Text>
          <View style={styles.heroFooter}>
            <Text style={styles.heroPrice}>{formatPrice(property.price)}</Text>
            <Text style={styles.heroExplore}>EXPLORE ↗</Text>
          </View>
        </View>
      </ImageBackground>
    </Pressable>
  );
}
