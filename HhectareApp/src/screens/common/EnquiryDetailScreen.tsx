import { Image, Pressable, Text, View } from 'react-native';
import { useMarketplace } from '../../context/MarketplaceContext';
import { EmptyState, Screen, StatusPill } from '../../components/ui';
import { PageHeader } from '../../components/PageHeader';
import { styles } from './EnquiriesScreen.styles';

export function EnquiryDetailScreen({
  id,
  onBack,
}: {
  id: string;
  onBack: () => void;
}) {
  const { enquiries, properties, updateEnquiry, role } = useMarketplace();
  const enquiry = enquiries.find(item => item.id === id);
  const property = properties.find(item => item.id === enquiry?.propertyId);
  if (!enquiry || !property)
    return (
      <Screen>
        <EmptyState
          icon="▤"
          title="Conversation not found"
          subtitle="Return to your enquiries to find the conversation."
        />
      </Screen>
    );
  return (
    <Screen contentStyle={styles.content}>
      <PageHeader title="Your conversation" onBack={onBack} />
      <View style={styles.property}>
        <Image source={{ uri: property.image }} style={styles.propertyImage} />
        <View style={{ flex: 1 }}>
          <Text style={styles.plot}>{property.title}</Text>
          <Text style={styles.date}>
            {property.location} · {property.id}
          </Text>
        </View>
        <StatusPill status={enquiry.status} />
      </View>
      <View style={styles.timeline}>
        <View style={styles.dot} />
        <View>
          <Text style={styles.name}>Enquiry sent</Text>
          <Text style={styles.date}>{enquiry.date}</Text>
        </View>
      </View>
      <View style={styles.message}>
        <Text style={styles.name}>{enquiry.buyer}</Text>
        <Text style={styles.preview}>{enquiry.preview}</Text>
      </View>
      {role === 'Seller' && (
        <>
          <Text style={styles.helper}>
            A thoughtful reply helps a buyer feel confident about taking the
            next step.
          </Text>
          <Pressable
            style={styles.reply}
            onPress={() => updateEnquiry(enquiry.id, 'Responded')}
          >
            <Text style={styles.replyText}>Mark as responded</Text>
          </Pressable>
          <Pressable
            style={styles.schedule}
            onPress={() => updateEnquiry(enquiry.id, 'Scheduled')}
          >
            <Text style={styles.replyText}>Schedule a visit</Text>
          </Pressable>
        </>
      )}
    </Screen>
  );
}
