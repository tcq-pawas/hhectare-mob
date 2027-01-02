import { usePreferences } from '../../../context/Preferences';
import { useStyles } from '../../../theme/useStyles';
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
import { styles as baseStyles } from './EnquiriesScreen.styles';

export function EnquiryDetailScreen({
  id,
  onBack,
  onOpenEnquiries,
}: {
  id: string;
  onBack: () => void;
  onOpenEnquiries: () => void;
}) {
  const { t } = usePreferences();
  const styles = useStyles(baseStyles);
  const { enquiries, properties, updateEnquiry, role } = useMarketplace();
  const incoming = role === 'Seller' || role === 'Agent';
  const enquiry = enquiries.find(item => item.id === id);
  const property = properties.find(item => item.id === enquiry?.propertyId);
  if (!enquiry)
    return (
      <Screen contentStyle={styles.inbox}>
        <PageHeader title={t('Conversation')} onBack={onBack} />
        <View style={styles.empty}>
          <EnquiryIllustration />
          <Text accessibilityRole="header" style={styles.emptyTitle}>
            {t('Conversation unavailable')}
          </Text>
          <Text style={styles.hint}>
            {t(
              'We couldn’t open this conversation. Check your enquiries for the latest messages.',
            )}
          </Text>
          <PrimaryButton
            title={t('View enquiries')}
            onPress={onOpenEnquiries}
            style={styles.cta}
          />
        </View>
      </Screen>
    );
  if (enquiry.teamRequest)
    return (
      <Screen contentStyle={styles.inbox}>
        <PageHeader title={t('Request details')} onBack={onBack} />
        <View style={styles.card}>
          <Text style={styles.propertyTitle}>{enquiry.propertyTitle}</Text>
          <Text style={styles.preview}>{enquiry.opening}</Text>
          <View style={styles.foot}>
            <Text style={styles.date}>{enquiry.date}</Text>
            <StatusPill status={enquiry.status} />
          </View>
        </View>
        <View style={styles.card}>
          <Text style={styles.name}>{t('Hhectare team')}</Text>
          <Text style={styles.preview}>
            {enquiry.teamResponse ||
              t(
                'Your request is in the Hhectare inbox. A reply will appear here. No message was sent directly to the external seller.',
              )}
          </Text>
        </View>
        <PrimaryButton title={t('My enquiries')} onPress={onOpenEnquiries} />
      </Screen>
    );
  return (
    <Screen scroll={false} contentStyle={styles.thread}>
      <PageHeader title={t('Conversation')} onBack={onBack} />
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
              {property?.title || enquiry.propertyTitle || t('Land enquiry')}
            </Text>
            {!!property?.location && (
              <Text style={styles.date}>{property.location}</Text>
            )}
            {property && (
              <Text style={styles.price}>
                {formatPrice(property.price, t)} · {property.area}
              </Text>
            )}
          </View>
          <StatusPill status={enquiry.status} />
        </View>
        {role === 'Seller' && (
          <View style={styles.actions}>
            <PrimaryButton
              small
              title={t('Mark as responded')}
              onPress={() => updateEnquiry(enquiry.id, 'Responded')}
            />
            <PrimaryButton
              small
              title={t('Schedule a visit')}
              outline
              onPress={() => updateEnquiry(enquiry.id, 'Scheduled')}
            />
          </View>
        )}
      </EnquiryChat>
    </Screen>
  );
}
