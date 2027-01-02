import { usePreferences } from '../../../context/Preferences';
import { useStyles } from '../../../theme/useStyles';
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
import { styles as baseStyles } from './ListingDetailsScreen.styles';

export function ListingDetailsScreen({
  id,
  navigate,
}: {
  id: string;
  navigate: (route: AppRoute) => void;
}) {
  const { t } = usePreferences();
  const styles = useStyles(baseStyles);
  const { properties } = useMarketplace();
  const item = properties.find(property => property.id === id);
  if (!item) return null;
  return (
    <Screen contentStyle={styles.content}>
      <PageHeader
        title={t('Your listing')}
        onBack={() => navigate('Listings')}
      />
      <View style={styles.image}>
        <PropertyGallery key={item.id} property={item} />
      </View>
      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.meta}>
        {item.location} · {item.id} · {formatPrice(item.price, t)}
      </Text>
      <View style={styles.status}>
        <StatusPill status={item.status} />
      </View>
      <View style={styles.stats}>
        <StatCard value={String(item.views)} label={t('Listing views')} />
        <StatCard value={String(item.enquiries)} label={t('Enquiries')} />
      </View>
      <SectionHeading eyebrow={t('KEEP IT FRESH')} title={t('Listing tools')} />
      <PrimaryButton
        title={t('Edit listing details')}
        outline
        onPress={() => navigate('AddLand')}
      />
      <PrimaryButton
        title={
          item.status === 'Active'
            ? t('Pause this listing')
            : t('Activate listing')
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
        title={t('See your enquiries')}
        tone="gold"
        onPress={() => navigate('SellerEnquiries')}
        style={styles.action}
      />
    </Screen>
  );
}
