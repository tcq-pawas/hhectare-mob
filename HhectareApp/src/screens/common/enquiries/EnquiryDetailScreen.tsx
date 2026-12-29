import { EnquiryChat } from './EnquiryChat';
import { Image, Text, View } from 'react-native';
import { useMarketplace } from '../../../context/MarketplaceContext';
import {
  formatPrice,
  PrimaryButton,
  Screen,
  StatusPill,
} from '../../../components/ui';
import { EnquiryIllustration } from './EnquiryIllustration';
import { PageHeader } from '../../../components/layout/PageHeader';
import { styles } from './EnquiriesScreen.styles';

export function EnquiryDetailScreen({
  id,
  onBack,
  onOpenEnquiries,
}: {
  id: string;
  onBack: () => void;
  onOpenEnquiries: () => void;
}) {
  const { enquiries, properties, updateEnquiry, role } = useMarketplace();
  const incoming = role === 'Seller' || role === 'Agent';
  const enquiry = enquiries.find(item => item.id === id);
  const property = properties.find(item => item.id === enquiry?.propertyId);
  if (!enquiry)
    return (
      <Screen contentStyle={styles.inbox}>
        <PageHeader title="Conversation" onBack={onBack} />
        <View style={styles.empty}>
          <EnquiryIllustration />
          <Text accessibilityRole="header" style={styles.emptyTitle}>
            Conversation unavailable
          </Text>
          <Text style={styles.hint}>
            We couldn’t open this conversation. Check your enquiries for the
            latest messages.
          </Text>
          <PrimaryButton
            title="View enquiries"
            onPress={onOpenEnquiries}
            style={styles.cta}
          />
        </View>
      </Screen>
    );
  if (enquiry.teamRequest)
    return (
      <Screen contentStyle={styles.inbox}>
        <PageHeader title="Request details" onBack={onBack} />
        <View style={styles.card}>
          <Text style={styles.propertyTitle}>{enquiry.propertyTitle}</Text>
          <Text style={styles.preview}>{enquiry.opening}</Text>
          <View style={styles.foot}>
            <Text style={styles.date}>{enquiry.date}</Text>
            <StatusPill status={enquiry.status} />
          </View>
        </View>
        <View style={styles.card}>
          <Text style={styles.name}>Hhectare team</Text>
          <Text style={styles.preview}>
            {enquiry.teamResponse ||
              'Your request is in the Hhectare inbox. A reply will appear here. No message was sent directly to the external seller.'}
          </Text>
        </View>
        <PrimaryButton title="My enquiries" onPress={onOpenEnquiries} />
      </Screen>
    );
  return (
    <Screen scroll={false} contentStyle={styles.thread}>
      <PageHeader title="Conversation" onBack={onBack} />
      <EnquiryChat
        key={enquiry.id}
        enquiry={enquiry}
        sellerSide={incoming}
        otherName={incoming ? enquiry.buyer : property?.seller || 'Seller'}
      >
        <View style={styles.property}>
          {!!property?.image && (
            <Image
              source={{ uri: property.image }}
              style={styles.propertyImage}
            />
          )}
          <View style={styles.identity}>
            <Text style={styles.propertyTitle}>
              {property?.title || enquiry.propertyTitle || 'Land enquiry'}
            </Text>
            {!!property?.location && (
              <Text style={styles.date}>{property.location}</Text>
            )}
            {property && (
              <Text style={styles.price}>
                {formatPrice(property.price)} · {property.area}
              </Text>
            )}
          </View>
          <StatusPill status={enquiry.status} />
        </View>
        {role === 'Seller' && (
          <View style={styles.actions}>
            <PrimaryButton
              small
              title="Mark as responded"
              onPress={() => updateEnquiry(enquiry.id, 'Responded')}
            />
            <PrimaryButton
              small
              title="Schedule a visit"
              outline
              onPress={() => updateEnquiry(enquiry.id, 'Scheduled')}
            />
          </View>
        )}
      </EnquiryChat>
    </Screen>
  );
}
