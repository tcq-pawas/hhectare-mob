import { listingError } from './listingError';
import React, { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { Property } from '../../../types';
import { useAuth } from '../../../context/AuthContext';
import { useMarketplace } from '../../../context/MarketplaceContext';
import { AppRoute } from '../../../navigation/routes';
import { PrimaryButton, PropertyCard, Screen } from '../../../components/ui';
import { PageHeader } from '../../../components/layout/PageHeader';
import { styles } from './PreviewListingScreen.styles';
import type { ListingDraft } from './AddLandScreen';

export function PreviewListingScreen({
  draft,
  navigate,
}: {
  draft: ListingDraft;
  navigate: (route: AppRoute) => void;
}) {
  const { addProperty } = useMarketplace();
  const [saving, setSaving] = useState<'Active' | 'Draft' | null>(null);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const { user } = useAuth();
  const property: Property = {
    seller: user?.name || 'Seller',
    source: 'local',
    id: 'HH-NEW',
    title: draft.title,
    category: draft.category,
    location: draft.location,
    district: draft.location.split(',').pop()?.trim() ?? draft.location,
    area: `${draft.area} Acres`,
    price: Number(draft.price.replace(/[^0-9]/g, '')),
    description:
      draft.description || 'A little more about what makes this land special.',
    verified: false,
    views: 0,
    enquiries: 0,
    status: 'Active',
    media: draft.media,
    image: draft.media.find(item => item.type === 'image')?.uri ?? '',
  };
  async function save(status: 'Active' | 'Draft') {
    if (saving) return;
    setSaving(status);
    setError('');
    setProgress(0);
    try {
      await addProperty({ ...property, status }, setProgress);
      navigate('Listings');
      if (status === 'Active')
        Alert.alert(
          'Your land is listed',
          'Your listing is now at the top of the marketplace.',
        );
    } catch (cause) {
      setError(listingError(cause, draft.media.length > 0));
    } finally {
      setSaving(null);
    }
  }
  const progressText =
    progress >= 100
      ? 'Waiting for confirmation…'
      : progress > 0
      ? 'Uploading ' + progress + '%…'
      : 'Saving…';
  return (
    <Screen contentStyle={styles.content}>
      <PageHeader
        title="A buyer’s first look"
        onBack={() => {
          if (!saving) navigate('AddLand');
        }}
        action={saving ? undefined : 'Edit'}
        onAction={() => {
          if (!saving) navigate('AddLand');
        }}
      />
      <Text style={styles.intro}>This is how your listing will appear.</Text>
      <PropertyCard
        property={property}
        saved={false}
        onPress={() => undefined}
        onSave={() => undefined}
      />
      <View style={styles.preview}>
        <Text style={styles.previewEyebrow}>YOUR LISTING STORY</Text>
        <Text style={styles.previewBody}>{property.description}</Text>
      </View>
      <View style={styles.pending}>
        <Text style={styles.pendingIcon}>✦</Text>
        <View style={styles.contentColumn}>
          <Text style={styles.pendingTitle}>Ready when you are.</Text>
          <Text style={styles.pendingSub}>
            Your listing will be visible with its verification status.
          </Text>
        </View>
      </View>
      <PrimaryButton
        tone="gold"
        disabled={!!saving}
        title={saving === 'Active' ? progressText : 'Publish this listing'}
        onPress={() => save('Active')}
        style={styles.primaryAction}
      />
      <PrimaryButton
        title={saving === 'Draft' ? progressText : 'Save as draft'}
        outline
        disabled={!!saving}
        onPress={() => save('Draft')}
        style={styles.secondaryAction}
      />
      {!!error && <Text style={styles.errorText}>{error}</Text>}
    </Screen>
  );
}
