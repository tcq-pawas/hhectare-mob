import React, { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { LandCategory, Property } from '../../types';
import { mockProperties } from '../../types';
import { useMarketplace } from '../../context/MarketplaceContext';
import { colors } from '../../theme';
import { AppRoute } from '../../navigation/routes';
import {
  CategoryChip,
  Field,
  PrimaryButton,
  PropertyCard,
  Screen,
} from '../../components/ui';
import { PageHeader } from '../../components/PageHeader';
import { styles } from './AddLandScreens.styles';

export interface ListingDraft {
  title: string;
  category: LandCategory;
  location: string;
  area: string;
  price: string;
  description: string;
}

export function AddLandScreen({
  navigate,
  onPreview,
}: {
  navigate: (route: AppRoute) => void;
  onPreview: (draft: ListingDraft) => void;
}) {
  const [draft, setDraft] = useState<ListingDraft>({
    title: '',
    category: 'Agricultural',
    location: '',
    area: '',
    price: '',
    description: '',
  });
  const set = (key: keyof ListingDraft, value: string) =>
    setDraft(current => ({ ...current, [key]: value }));
  return (
    <Screen contentStyle={styles.content}>
      <PageHeader title="Add your land" onBack={() => navigate('SellerHome')} />
      <Text style={styles.intro}>A good listing starts with a good story.</Text>
      <View style={styles.step}>
        <Text style={styles.stepNum}>1</Text>
        <View>
          <Text style={styles.stepTitle}>A few essentials</Text>
          <Text style={styles.stepSub}>Tell us a little about this place.</Text>
        </View>
      </View>
      <Field
        label="What would you call it?"
        placeholder="e.g. The orchard at Mulshi"
        value={draft.title}
        onChangeText={value => set('title', value)}
      />
      <Text style={styles.label}>What kind of land is it?</Text>
      <View style={styles.categories}>
        {(
          [
            'Agricultural',
            'Residential',
            'Commercial',
            'Farmhouse',
          ] as LandCategory[]
        ).map(value => (
          <CategoryChip
            key={value}
            label={value}
            selected={draft.category === value}
            onPress={() => set('category', value)}
          />
        ))}
      </View>
      <Field
        label="Where can buyers find it?"
        placeholder="Village, taluka, district"
        value={draft.location}
        onChangeText={value => set('location', value)}
      />
      <Field
        label="How much land? (Acres)"
        placeholder="e.g. 2.5"
        keyboardType="numeric"
        value={draft.area}
        onChangeText={value => set('area', value)}
      />
      <Field
        label="Your asking price (₹)"
        placeholder="e.g. 8750000"
        keyboardType="numeric"
        value={draft.price}
        onChangeText={value => set('price', value)}
      />
      <Field
        label="What makes this place special?"
        placeholder="Share a few details buyers would love to know…"
        value={draft.description}
        onChangeText={value => set('description', value)}
        multiline
      />
      <Text style={styles.label}>A first look</Text>
      <Pressable
        style={styles.photo}
        onPress={() =>
          Alert.alert(
            'Photo picker',
            'You can connect the photo picker here in the next phase.',
          )
        }
      >
        <Text style={styles.plus}>＋</Text>
        <Text style={styles.photoTitle}>Add a few photographs</Text>
        <Text style={styles.photoBody}>
          A clear view makes all the difference.
        </Text>
        <Text style={styles.photoTag}>PICKER PREVIEW</Text>
      </Pressable>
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
        style={{ marginTop: 20 }}
      />
      <Text style={styles.note}>
        Nothing is published until you’re happy with how it looks.
      </Text>
    </Screen>
  );
}
