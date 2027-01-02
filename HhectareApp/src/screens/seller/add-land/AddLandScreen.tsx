import { usePreferences } from '../../../context/Preferences';
import { useStyles } from '../../../theme/useStyles';
import React, { useState } from 'react';
import { Alert, Image, Pressable, ScrollView, Text, View } from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { landCategories, LandCategory, PropertyMedia } from '../../../types';
import { AppRoute } from '../../../navigation/routes';
import {
  CategoryChip,
  Field,
  PrimaryButton,
  Screen,
} from '../../../components/ui';
import { PageHeader } from '../../../components/layout/PageHeader';
import { styles as baseStyles } from './AddLandScreen.styles';

export interface ListingDraft {
  title: string;
  category: LandCategory;
  location: string;
  area: string;
  price: string;
  description: string;
  media: PropertyMedia[];
}

const MAX_MEDIA = 10;

export function AddLandScreen({
  navigate,
  onPreview,
  initialDraft,
}: {
  navigate: (route: AppRoute) => void;
  initialDraft?: ListingDraft;
  onPreview: (draft: ListingDraft) => void;
}) {
  const { t } = usePreferences();
  const styles = useStyles(baseStyles);
  const [draft, setDraft] = useState<ListingDraft>(
    initialDraft ?? {
      title: '',
      category: 'Agricultural',
      location: '',
      area: '',
      price: '',
      description: '',
      media: [],
    },
  );
  const set = (key: keyof ListingDraft, value: string) =>
    setDraft(current => ({ ...current, [key]: value }));
  const pickMedia = async () => {
    const remaining = MAX_MEDIA - draft.media.length;
    if (remaining <= 0) return;
    let response;
    try {
      response = await launchImageLibrary({
        mediaType: 'mixed',
        selectionLimit: remaining,
        assetRepresentationMode: 'compatible',
        maxWidth: 1920,
        maxHeight: 1920,
        quality: 0.8,
      });
    } catch {
      Alert.alert(t('Could not open your gallery'), t('Please try again.'));
      return;
    }
    if (response.didCancel) return;
    if (response.errorCode) {
      Alert.alert(
        t('Could not open your gallery'),
        response.errorMessage || t('Please try again.'),
      );
      return;
    }
    const selected = (response.assets ?? []).flatMap(asset => {
      if (!asset.uri) return [];
      const mimeType = asset.type || 'image/jpeg';
      return [
        {
          uri: asset.uri,
          type: mimeType.startsWith('video/')
            ? ('video' as const)
            : ('image' as const),
          mimeType,
          fileName: asset.fileName || `property-${Date.now()}`,
        },
      ];
    });
    setDraft(current => ({
      ...current,
      media: [...current.media, ...selected].slice(0, MAX_MEDIA),
    }));
  };
  return (
    <Screen contentStyle={styles.content}>
      <PageHeader
        title={t('Add your land')}
        onBack={() => navigate('SellerHome')}
      />
      <Text style={styles.intro}>
        {t('A good listing starts with a good story.')}
      </Text>
      <View style={styles.step}>
        <Text style={styles.stepNum}>1</Text>
        <View>
          <Text style={styles.stepTitle}>{t('A few essentials')}</Text>
          <Text style={styles.stepSub}>
            {t('Tell us a little about this place.')}
          </Text>
        </View>
      </View>
      <Field
        label={t('What would you call it?')}
        placeholder={t('e.g. The orchard at Mulshi')}
        value={draft.title}
        onChangeText={value => set('title', value)}
      />
      <Text style={styles.label}>{t('What kind of land is it?')}</Text>
      <View style={styles.categories}>
        {landCategories.map(value => (
          <CategoryChip
            key={value}
            label={value}
            selected={draft.category === value}
            onPress={() => set('category', value)}
          />
        ))}
      </View>
      <Field
        label={t('Where can buyers find it?')}
        placeholder={t('Village, taluka, district')}
        value={draft.location}
        onChangeText={value => set('location', value)}
      />
      <Field
        label={t('How much land? (Acres)')}
        placeholder="e.g. 2.5"
        keyboardType="numeric"
        value={draft.area}
        onChangeText={value => set('area', value)}
      />
      <Field
        label={t('Your asking price (₹)')}
        placeholder="e.g. 8750000"
        keyboardType="numeric"
        value={draft.price}
        onChangeText={value => set('price', value)}
      />
      <Field
        label={t('What makes this place special?')}
        placeholder={t('Share a few details buyers would love to know…')}
        value={draft.description}
        onChangeText={value => set('description', value)}
        multiline
      />
      <Text style={styles.label}>{t('A first look')}</Text>
      <Pressable style={styles.photo} onPress={pickMedia}>
        <Text style={styles.plus}>＋</Text>
        <Text style={styles.photoTitle}>{t('Add photos or videos')}</Text>
        <Text style={styles.photoBody}>
          {t('Choose up to 10 items from your phone.')}
        </Text>
        <Text style={styles.photoTag}>
          {draft.media.length}/{MAX_MEDIA}
        </Text>
      </Pressable>
      {draft.media.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.mediaAction}
        >
          {draft.media.map((media, index) => (
            <View key={`${media.uri}-${index}`} style={styles.mediaTile}>
              {media.type === 'image' ? (
                <Image source={{ uri: media.uri }} style={styles.mediaThumb} />
              ) : (
                <View style={[styles.mediaThumb, styles.videoThumb]}>
                  <Text style={styles.videoText}>{t('▶ VIDEO')}</Text>
                </View>
              )}
              <Pressable
                style={styles.removeMedia}
                onPress={() =>
                  setDraft(current => ({
                    ...current,
                    media: current.media.filter((_, i) => i !== index),
                  }))
                }
              >
                <Text style={styles.removeMediaText}>×</Text>
              </Pressable>
            </View>
          ))}
        </ScrollView>
      )}
      <PrimaryButton
        title="Preview your listing  →"
        tone="gold"
        onPress={() => {
          if (
            !draft.title.trim() ||
            !draft.location.trim() ||
            !draft.area.trim() ||
            !draft.price.trim()
          ) {
            Alert.alert(
              'A few details are missing',
              'Add the title, location, area and asking price to preview this listing.',
            );
            return;
          }
          onPreview(draft);
          navigate('PreviewListing');
        }}
        style={styles.previewAction}
      />
      <Text style={styles.note}>
        {t('Nothing is published until you’re happy with how it looks.')}
      </Text>
    </Screen>
  );
}
