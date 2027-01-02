import { usePreferences } from '../../context/Preferences';
import { useStyles } from '../../theme/useStyles';
import React, { useEffect, useState } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import type { Property } from '../../types';
import { styles as baseStyles } from './PropertyCard.styles';
import { formatPrice } from './formatPrice';
import { LineIcon } from '../ui/LineIcon';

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
  const { t } = usePreferences();
  const styles = useStyles(baseStyles);
  const imageUris = Array.from(
    new Set(
      [
        property.image,
        ...(property.media ?? [])
          .filter(item => item.type === 'image')
          .map(item => item.uri),
      ].filter(Boolean),
    ),
  );
  const [imageIndex, setImageIndex] = useState(0);

  useEffect(() => {
    setImageIndex(0);
  }, [property.id, property.image, property.media]);

  const hasVideo = property.media?.some(item => item.type === 'video');
  const imageUri = imageUris[imageIndex];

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
        {imageUri ? (
          <Image
            key={imageUri}
            source={{ uri: imageUri }}
            style={styles.propertyImage}
            onError={() => setImageIndex(imageIndex + 1)}
          />
        ) : (
          <View style={[styles.propertyImage, styles.mediaFallback]}>
            <LineIcon
              name={hasVideo ? 'video' : 'photo'}
              size={32}
              color="#347355"
              strokeWidth={1.4}
            />
            <Text style={styles.fallbackLabel}>
              {hasVideo
                ? t('Video')
                : imageUris.length
                ? t('Photo unavailable')
                : t('No photo uploaded')}
            </Text>
          </View>
        )}
        <View style={styles.imageTopRow}>
          <Pressable
            onPress={e => {
              e.stopPropagation();
              onSave();
            }}
            style={styles.bookmark}
          >
            <LineIcon
              name="heart"
              size={20}
              color={saved ? '#B34D48' : '#0F3D2E'}
              fill={saved ? '#B34D48' : 'none'}
            />
          </Pressable>
        </View>
        {property.verified && (
          <View style={styles.verified}>
            <Text style={styles.verifiedText}>{t('✓ VERIFIED LAND')}</Text>
          </View>
        )}
      </View>
      <View style={styles.propertyInfo}>
        <View style={styles.propertyTitleRow}>
          <Text style={styles.propertyTitle} numberOfLines={1}>
            {property.title}
          </Text>
          <View style={styles.categoryTag}>
            <Text style={styles.categoryTagText}>{t(property.category)}</Text>
          </View>
        </View>
        {!!property.location?.trim() && (
          <Text style={styles.locationLine} numberOfLines={1}>
            ⌖ {property.location.trim()}
          </Text>
        )}
        <View style={styles.priceRow}>
          <Text style={styles.price}>{formatPrice(property.price, t)}</Text>
          {!!property.area?.trim() &&
            property.area.trim().toLowerCase() !== 'area not specified' && (
              <Text style={styles.areaText} numberOfLines={1}>
                {property.area.trim()}
              </Text>
            )}
        </View>
      </View>
    </Pressable>
  );
}
