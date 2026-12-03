import React, { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { LandCategory, Property } from '../../types';
import { mockProperties } from '../../types';
import { useMarketplace } from '../../context/MarketplaceContext';
import { colors } from '../../theme';
import { AppRoute } from '../../navigation/routes';
import {
  CategoryChip,
  Field,
  PrimaryButton,
  PropertyCard,
  Screen,
} from '../../components/ui';
import { PageHeader } from '../../components/PageHeader';
import { styles } from './AddLandScreens.styles';
import type { ListingDraft } from './AddLandScreen';

export function PreviewListingScreen({
  draft,
  navigate,
}: {
  draft: ListingDraft;
  navigate: (route: AppRoute) => void;
}) {
  const { properties, addProperty } = useMarketplace();
  const sample = properties[0] ?? mockProperties[0];
  if (!sample) return null;
  const property: Property = {
    ...sample,
    id: 'HH-NEW',
    title: draft.title,
    category: draft.category,
    location: draft.location,
    district: draft.location.split(',').pop()?.trim() ?? draft.location,
    area: `${draft.area} Acres`,
    price: Number(draft.price.replace(/[^0-9]/g, '')),
    description:
      draft.description || 'A little more about what makes this land special.',
    verified: false,
    views: 0,
    enquiries: 0,
    status: 'Active',
  };
  return (
    <Screen contentStyle={styles.content}>
      <PageHeader
        title="A buyer’s first look"
        onBack={() => navigate('AddLand')}
        action="Edit"
        onAction={() => navigate('AddLand')}
      />
      <Text style={styles.intro}>This is how your listing will appear.</Text>
      <PropertyCard
        property={property}
        saved={false}
        onPress={() => undefined}
        onSave={() => undefined}
      />
      <View style={styles.preview}>
        <Text style={styles.previewEyebrow}>YOUR LISTING STORY</Text>
        <Text style={styles.previewBody}>{property.description}</Text>
      </View>
      <View style={styles.pending}>
        <Text style={styles.pendingIcon}>✦</Text>
        <View style={{ flex: 1 }}>
          <Text style={styles.pendingTitle}>Ready when you are.</Text>
          <Text style={styles.pendingSub}>
            Your listing will be visible with its verification status.
          </Text>
        </View>
      </View>
      <PrimaryButton
        title="Publish this listing"
        tone="gold"
        onPress={() => {
          addProperty({ ...property, id: `HH-${2482 + properties.length}` });
          navigate('Listings');
          Alert.alert(
            'Your land is on its way',
            'Your listing has been added for review.',
          );
        }}
        style={{ marginTop: 20 }}
      />
      <PrimaryButton
        title="Save as draft"
        outline
        onPress={() => {
          addProperty({
            ...property,
            id: `HH-${2482 + properties.length}`,
            status: 'Draft',
          });
          navigate('Listings');
        }}
        style={{ marginTop: 10 }}
      />
    </Screen>
  );
}
