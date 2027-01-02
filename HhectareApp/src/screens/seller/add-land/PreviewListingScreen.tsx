import { usePreferences } from '../../../context/Preferences';
import { useStyles } from '../../../theme/useStyles';
import { listingError } from './listingError';
import React, { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { Property } from '../../../types';
import { useAuth } from '../../../context/AuthContext';
import { useMarketplace } from '../../../context/MarketplaceContext';
import { AppRoute } from '../../../navigation/routes';
import { PrimaryButton, PropertyCard, Screen } from '../../../components/ui';
import { PageHeader } from '../../../components/layout/PageHeader';
import { styles as baseStyles } from './PreviewListingScreen.styles';
import type { ListingDraft } from './AddLandScreen';

export function PreviewListingScreen({
  draft,
  navigate,
}: {
  draft: ListingDraft;
  navigate: (route: AppRoute) => void;
}) {
  const { t } = usePreferences();
  const styles = useStyles(baseStyles);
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
      draft.description ||
      t('A little more about what makes this land special.'),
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
          t('Your land is listed'),
          t('Your listing is now at the top of the marketplace.'),
        );
    } catch (cause) {
      setError(listingError(cause, draft.media.length > 0));
    } finally {
      setSaving(null);
    }
  }
  const progressText =
    progress >= 100
      ? t('Waiting for confirmation…')
      : progress > 0
      ? 'Uploading ' + progress + '%…'
      : t('Saving…');
  return (
    <Screen contentStyle={styles.content}>
      <PageHeader
        title={t('A buyer’s first look')}
        onBack={() => {
          if (!saving) navigate('AddLand');
        }}
        action={saving ? undefined : t('Edit')}
        onAction={() => {
          if (!saving) navigate('AddLand');
        }}
      />
      <Text style={styles.intro}>
        {t('This is how your listing will appear.')}
      </Text>
      <PropertyCard
        property={property}
        saved={false}
        onPress={() => undefined}
        onSave={() => undefined}
      />
      <View style={styles.preview}>
        <Text style={styles.previewEyebrow}>{t('YOUR LISTING STORY')}</Text>
        <Text style={styles.previewBody}>{property.description}</Text>
      </View>
      <View style={styles.pending}>
        <Text style={styles.pendingIcon}>✦</Text>
        <View style={styles.contentColumn}>
          <Text style={styles.pendingTitle}>{t('Ready when you are.')}</Text>
          <Text style={styles.pendingSub}>
            {t('Your listing will be visible with its verification status.')}
          </Text>
        </View>
      </View>
      <PrimaryButton
        tone="gold"
        disabled={!!saving}
        title={saving === 'Active' ? progressText : t('Publish this listing')}
        onPress={() => save('Active')}
        style={styles.primaryAction}
      />
      <PrimaryButton
        title={saving === 'Draft' ? progressText : t('Save as draft')}
        outline
        disabled={!!saving}
        onPress={() => save('Draft')}
        style={styles.secondaryAction}
      />
      {!!error && <Text style={styles.errorText}>{t(error)}</Text>}
    </Screen>
  );
}
