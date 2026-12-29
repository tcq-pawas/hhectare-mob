import { PropertyGallery } from '../../../components/property/PropertyGallery';
import React from 'react';
import { Alert, Text, View } from 'react-native';
import { useMarketplace } from '../../../context/MarketplaceContext';
import { AppRoute } from '../../../navigation/routes';
import {
  PrimaryButton,
  Screen,
  SectionHeading,
  StatCard,
  StatusPill,
  formatPrice,
} from '../../../components/ui';
import { PageHeader } from '../../../components/layout/PageHeader';
import { styles } from './ListingDetailsScreen.styles';

export function ListingDetailsScreen({
  id,
  navigate,
}: {
  id: string;
  navigate: (route: AppRoute) => void;
}) {
  const { properties } = useMarketplace();
  const item = properties.find(property => property.id === id);
  if (!item) return null;
  return (
    <Screen contentStyle={styles.content}>
      <PageHeader title="Your listing" onBack={() => navigate('Listings')} />
      <View style={styles.image}>
        <PropertyGallery key={item.id} property={item} />
      </View>
      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.meta}>
        {item.location} · {item.id} · {formatPrice(item.price)}
      </Text>
      <View style={styles.status}>
        <StatusPill status={item.status} />
      </View>
      <View style={styles.stats}>
        <StatCard value={String(item.views)} label="Listing views" />
        <StatCard value={String(item.enquiries)} label="Enquiries" />
      </View>
      <SectionHeading eyebrow="KEEP IT FRESH" title="Listing tools" />
      <PrimaryButton
        title="Edit listing details"
        outline
        onPress={() => navigate('AddLand')}
      />
      <PrimaryButton
        title={
          item.status === 'Active' ? 'Pause this listing' : 'Activate listing'
        }
        onPress={() =>
          Alert.alert(
            'Listing updated',
            'Listing controls can connect to the service API.',
          )
        }
        style={styles.action}
      />
      <PrimaryButton
        title="See your enquiries"
        tone="gold"
        onPress={() => navigate('SellerEnquiries')}
        style={styles.action}
      />
    </Screen>
  );
}
