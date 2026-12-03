import React from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { useMarketplace } from '../../context/MarketplaceContext';
import { colors } from '../../theme';
import { AppRoute } from '../../navigation/routes';
import { EmptyState, Screen, StatusPill } from '../../components/ui';
import { PageHeader } from '../../components/PageHeader';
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
  const { enquiries, properties } = useMarketplace();
  return (
    <Screen contentStyle={styles.content}>
      <PageHeader title={seller ? 'Buyer enquiries' : 'My enquiries'} />
      <Text style={styles.intro}>Every conversation, in one easy place.</Text>
      {enquiries.length ? (
        enquiries.map(item => {
          const property = properties.find(plot => plot.id === item.propertyId);
          return (
            <Pressable
              key={item.id}
              onPress={() => {
                onSelect(item.id);
                navigate('EnquiryDetail');
              }}
              style={styles.card}
            >
              <View style={styles.row}>
                <View style={styles.avatar}>
                  <Text style={styles.initial}>
                    {(seller ? item.buyer : property?.seller ?? 'H')
                      .split(' ')
                      .map(word => word[0])
                      .join('')}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>
                    {seller
                      ? item.buyer
                      : property?.seller ?? 'Hhectare Seller'}
                  </Text>
                  <Text style={styles.plot}>{property?.title}</Text>
                </View>
                <StatusPill status={item.status} />
              </View>
              <Text style={styles.preview} numberOfLines={2}>
                {item.preview}
              </Text>
              <View style={styles.foot}>
                <Text style={styles.date}>{item.date}</Text>
                <Text style={styles.link}>VIEW CONVERSATION →</Text>
              </View>
            </Pressable>
          );
        })
      ) : (
        <EmptyState
          icon="▤"
          title="No conversations yet"
          subtitle="When you enquire about land, your conversations will show up here."
          action="Find land"
          onAction={() => navigate('Search')}
        />
      )}
    </Screen>
  );
}

export { EnquiryDetailScreen } from './EnquiryDetailScreen';
