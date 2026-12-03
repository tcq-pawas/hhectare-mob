import React from 'react';
import { Alert, Image, Text, View } from 'react-native';
import { useMarketplace } from '../../context/MarketplaceContext';
import { colors } from '../../theme';
import { AppRoute } from '../../navigation/routes';
import {
  PrimaryButton,
  Screen,
  SectionHeading,
  StatCard,
  StatusPill,
  formatPrice,
} from '../../components/ui';
import { PageHeader } from '../../components/PageHeader';
import { styles } from './ListingDetailsScreen.styles';

export function ListingDetailsScreen({
  id,
  navigate,
}: {
  id: string;
  navigate: (route: AppRoute) => void;
}) {
  const { properties } = useMarketplace();
  const item = properties.find(property => property.id === id) ?? properties[0];
  if (!item) return null;
  return (
    <Screen contentStyle={styles.content}>
      <PageHeader title="Your listing" onBack={() => navigate('Listings')} />
      <Image source={{ uri: item.image }} style={styles.image} />
      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.meta}>
        {item.location} · {item.id} · {formatPrice(item.price)}
      </Text>
      <View style={{ alignSelf: 'flex-start', marginTop: 10 }}>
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
        style={{ marginTop: 10 }}
      />
      <PrimaryButton
        title="See your enquiries"
        tone="gold"
        onPress={() => navigate('SellerEnquiries')}
        style={{ marginTop: 10 }}
      />
    </Screen>
  );
}
