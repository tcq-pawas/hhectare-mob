import React from 'react';
import {
  Image,
  ImageBackground,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { Property } from '../../types';
import { styles } from './BrandMark.styles';

export function BrandMark({
  light = false,
  compact = false,
}: {
  light?: boolean;
  compact?: boolean;
}) {
  return (
    <View style={styles.brandRow}>
      <View style={[styles.brandIcon, light && styles.brandIconLight]}>
        <Text style={styles.brandGlyph}>H</Text>
      </View>
      <View>
        <Text
          style={[
            styles.brandName,
            light && styles.textWhite,
            compact && styles.brandNameSmall,
          ]}
        >
          hhectare
        </Text>
        {!compact && (
          <Text
            style={[styles.brandTagline, light && styles.brandTaglineLight]}
          >
            LAND, WITH A LITTLE MORE MEANING
          </Text>
        )}
      </View>
    </View>
  );
}
