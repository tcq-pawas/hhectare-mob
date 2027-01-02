import { usePreferences } from '../../../context/Preferences';
import { useStyles } from '../../../theme/useStyles';
import { PropertyGallery } from '../../../components/property/PropertyGallery';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useMarketplace } from '../../../context/MarketplaceContext';

import {
  PrimaryButton,
  Screen,
  SectionHeading,
  StatusPill,
  formatPrice,
} from '../../../components/ui';
import { PageHeader } from '../../../components/layout/PageHeader';
import { LineIcon } from '../../../components/ui/LineIcon';
import { styles as baseStyles } from './LandDetailsScreen.styles';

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
  const { t } = usePreferences();
  const styles = useStyles(baseStyles);
  const { properties, savedIds, enquiries } = useMarketplace();
  const property = properties.find(item => item.id === propertyId);
  if (!property)
    return (
      <Screen>
        <Text>{t('Property not found.')}</Text>
      </Screen>
    );
  const external = property.source === 'x-realtors';
  const requested =
    external &&
    enquiries.some(row => row.propertyId === property.id && row.teamRequest);
  return (
    <Screen contentStyle={styles.content}>
      <PageHeader title={t('Land details')} onBack={onBack} />
      <View style={styles.imageWrap}>
        <PropertyGallery key={property.id} property={property} />
        <Text style={styles.category}>
          {t(property.category).toUpperCase()}
        </Text>
        <Pressable
          onPress={onToggleSave}
          accessibilityRole="button"
          accessibilityLabel={
            savedIds.includes(property.id)
              ? t('Remove saved property')
              : t('Save property')
          }
          style={styles.bookmark}
        >
          <LineIcon
            name="heart"
            size={21}
            color={savedIds.includes(property.id) ? '#B34D48' : '#0F3D2E'}
            fill={savedIds.includes(property.id) ? '#B34D48' : 'none'}
          />
        </Pressable>
      </View>
      {property.verified && (
        <View style={styles.verified}>
          <Text style={styles.check}>✓</Text>
          <Text style={styles.verifiedText}>
            {t('HHECTARE VERIFIED · TITLE REVIEWED')}
          </Text>
          <Text style={styles.id}>{property.id}</Text>
        </View>
      )}
      <Text style={styles.title}>{property.title}</Text>
      <Text style={styles.location}>
        ⌖ {property.location}
        {t(', Maharashtra')}
      </Text>
      <View style={styles.summary}>
        <View>
          <Text style={styles.price}>{formatPrice(property.price, t)}</Text>
          <Text style={styles.hint}>{t('Total asking price')}</Text>
        </View>
        <View style={styles.divider} />
        <View>
          <Text style={styles.area}>{property.area}</Text>
          <Text style={styles.hint}>{t('Plot area')}</Text>
        </View>
      </View>
      <SectionHeading eyebrow={t('A CLOSER LOOK')} title={t('The details')} />
      <View style={styles.specs}>
        <Spec label={t('Land type')} value={t(property.category)} />
        <Spec label={t('Ownership')} value={t('Clear title')} />
        <Spec label={t('Road access')} value={t('All-season road')} />
        <Spec label={t('Listing ID')} value={property.id} />
      </View>
      <SectionHeading
        eyebrow={t('ABOUT THIS PLACE')}
        title={t('A little more about it')}
      />
      <Text style={styles.description}>{property.description}</Text>
      <SectionHeading
        eyebrow={t('A REAL PERSON, A REAL PLACE')}
        title={t('Meet your seller')}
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
        <View style={styles.sellerInfo}>
          <Text style={styles.sellerName}>{property.seller}</Text>
          <Text style={styles.sellerSub}>
            {external
              ? t('Listed on X-Realtors')
              : t('Verified property owner · Since 2022')}
          </Text>
        </View>
        {!external && <StatusPill status={t('Verified')} />}
      </View>
      {external && (
        <Text style={styles.requestNote}>
          {t(
            "Hhectare handles requests for this listing. You can check the team's reply in My enquiries. Direct seller chat is unavailable.",
          )}
        </Text>
      )}
      <PrimaryButton
        title={
          external
            ? requested
              ? t('View request')
              : t('Request details from Hhectare')
            : 'Send an enquiry  \u2192'
        }
        tone="gold"
        onPress={onSendEnquiry}
        style={styles.action}
      />
    </Screen>
  );
}

function Spec({ label, value }: { label: string; value: string }) {
  const styles = useStyles(baseStyles);
  return (
    <View style={styles.spec}>
      <Text style={styles.specLabel}>{label.toUpperCase()}</Text>
      <Text style={styles.specValue}>{value}</Text>
    </View>
  );
}
