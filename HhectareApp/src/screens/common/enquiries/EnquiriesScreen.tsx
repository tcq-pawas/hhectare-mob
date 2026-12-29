import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useMarketplace } from '../../../context/MarketplaceContext';
import { EnquiryIllustration } from './EnquiryIllustration';
import { AppRoute } from '../../../navigation/routes';
import {
  BrandMark,
  PrimaryButton,
  Screen,
  StatusPill,
} from '../../../components/ui';

import { styles } from './EnquiriesScreen.styles';

export function EnquiriesScreen({
  seller,
  navigate,
  onSelect,
}: {
  seller: boolean;
  navigate: (route: AppRoute) => void;
  onSelect: (id: string) => void;
}) {
  const { enquiries, properties, propertiesLoading, propertiesError } =
    useMarketplace();
  const needsListing =
    seller && !propertiesLoading && !propertiesError && properties.length === 0;
  return (
    <Screen contentStyle={styles.inbox}>
      <View style={styles.header}>
        <BrandMark compact />
        <Text accessibilityRole="header" style={styles.heading}>
          {seller ? 'Buyer enquiries' : 'My enquiries'}
        </Text>
      </View>
      {enquiries.length ? (
        enquiries.map(item => {
          const property = properties.find(plot => plot.id === item.propertyId);
          const contact = seller
            ? item.buyer
            : item.teamRequest
            ? 'Hhectare team'
            : property?.seller ?? 'Hhectare Seller';
          return (
            <Pressable
              key={item.id}
              onPress={() => {
                onSelect(item.id);
                navigate('EnquiryDetail');
              }}
              accessibilityRole="button"
              style={styles.card}
            >
              <View style={styles.row}>
                <View style={styles.avatar}>
                  <Text style={styles.initial}>
                    {contact
                      .split(' ')
                      .map(word => word[0])
                      .join('')}
                  </Text>
                </View>
                <View style={styles.identity}>
                  <Text style={styles.name}>{contact}</Text>
                  {!!(property?.title || item.propertyTitle) && (
                    <Text numberOfLines={1} style={styles.plot}>
                      {property?.title || item.propertyTitle}
                    </Text>
                  )}
                </View>
                <StatusPill status={item.status} />
              </View>
              <Text style={styles.preview} numberOfLines={2}>
                {item.preview}
              </Text>
              <View style={styles.foot}>
                <Text style={styles.date}>{item.date}</Text>
                <Text style={styles.link}>View enquiry</Text>
              </View>
            </Pressable>
          );
        })
      ) : (
        <View style={styles.empty}>
          <EnquiryIllustration />
          <Text style={styles.emptyTitle}>No enquiries yet</Text>
          <Text style={styles.hint}>
            {needsListing
              ? 'List your land so buyers can ask about the price, location or a site visit.'
              : seller
              ? 'When buyers ask about your listings, their messages will appear here.'
              : 'Send an enquiry on a property to start a conversation with the seller.'}
          </Text>
          <PrimaryButton
            title={
              needsListing
                ? 'Add land'
                : seller
                ? 'View my listings'
                : 'Find land'
            }
            onPress={() =>
              navigate(
                needsListing ? 'AddLand' : seller ? 'Listings' : 'Search',
              )
            }
            style={styles.cta}
          />
        </View>
      )}
    </Screen>
  );
}
