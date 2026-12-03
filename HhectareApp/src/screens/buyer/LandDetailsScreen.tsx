import React from 'react';
import { Image, Text, View } from 'react-native';
import { useMarketplace } from '../../context/MarketplaceContext';
import { Property } from '../../types';
import {
  PrimaryButton,
  Screen,
  SectionHeading,
  StatusPill,
  formatPrice,
} from '../../components/ui';
import { PageHeader } from '../../components/PageHeader';
import { styles } from './LandDetailsScreen.styles';

export function LandDetailsScreen({
  propertyId,
  onBack,
  onSendEnquiry,
  onToggleSave,
}: {
  propertyId: string;
  onBack: () => void;
  onSendEnquiry: () => void;
  onToggleSave: () => void;
}) {
  const { properties, savedIds } = useMarketplace();
  const property =
    properties.find(item => item.id === propertyId) ?? properties[0];
  if (!property)
    return (
      <Screen>
        <Text>Property not found.</Text>
      </Screen>
    );
  return (
    <Screen contentStyle={styles.content}>
      <PageHeader
        title="Land details"
        onBack={onBack}
        action="Share"
        onAction={() => undefined}
      />
      <View style={styles.imageWrap}>
        <Image source={{ uri: property.image }} style={styles.image} />
        <Text style={styles.category}>{property.category.toUpperCase()}</Text>
        <Text
          onPress={onToggleSave}
          accessibilityRole="button"
          accessibilityLabel={
            savedIds.includes(property.id)
              ? 'Remove saved property'
              : 'Save property'
          }
          style={styles.bookmark}
        >
          {savedIds.includes(property.id) ? '♥' : '♡'}
        </Text>
      </View>
      {property.verified && (
        <View style={styles.verified}>
          <Text style={styles.check}>✓</Text>
          <Text style={styles.verifiedText}>
            HHECTARE VERIFIED · TITLE REVIEWED
          </Text>
          <Text style={styles.id}>{property.id}</Text>
        </View>
      )}
      <Text style={styles.title}>{property.title}</Text>
      <Text style={styles.location}>⌖ {property.location}, Maharashtra</Text>
      <View style={styles.summary}>
        <View>
          <Text style={styles.price}>{formatPrice(property.price)}</Text>
          <Text style={styles.hint}>Total asking price</Text>
        </View>
        <View style={styles.divider} />
        <View>
          <Text style={styles.area}>{property.area}</Text>
          <Text style={styles.hint}>Plot area</Text>
        </View>
      </View>
      <SectionHeading eyebrow="A CLOSER LOOK" title="The details" />
      <View style={styles.specs}>
        <Spec label="Land type" value={property.category} />
        <Spec label="Ownership" value="Clear title" />
        <Spec label="Road access" value="All-season road" />
        <Spec label="Listing ID" value={property.id} />
      </View>
      <SectionHeading
        eyebrow="ABOUT THIS PLACE"
        title="A little more about it"
      />
      <Text style={styles.description}>{property.description}</Text>
      <View style={styles.map}>
        <Text style={styles.mapRoad}>╱ ───────── ╲</Text>
        <Text style={styles.mapPin}>⌖</Text>
        <Text style={styles.mapName}>{property.location.toUpperCase()}</Text>
      </View>
      <SectionHeading
        eyebrow="A REAL PERSON, A REAL PLACE"
        title="Meet your seller"
      />
      <View style={styles.seller}>
        <View style={styles.sellerAvatar}>
          <Text style={styles.initials}>
            {property.seller
              .split(' ')
              .map(word => word[0])
              .join('')}
          </Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.sellerName}>{property.seller}</Text>
          <Text style={styles.sellerSub}>
            Verified property owner · Since 2022
          </Text>
        </View>
        <StatusPill status="Verified" />
      </View>
      <PrimaryButton
        title="Send an enquiry  →"
        tone="gold"
        onPress={onSendEnquiry}
        style={{ marginTop: 20 }}
      />
    </Screen>
  );
}

function Spec({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.spec}>
      <Text style={styles.specLabel}>{label.toUpperCase()}</Text>
      <Text style={styles.specValue}>{value}</Text>
    </View>
  );
}
