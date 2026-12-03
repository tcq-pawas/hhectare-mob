import React, { useState } from 'react';
import { Pressable, Switch, Text, View } from 'react-native';
import { colors } from '../../theme';
import { AppRoute } from '../../navigation/routes';
import {
  CategoryChip,
  EmptyState,
  PrimaryButton,
  Screen,
} from '../../components/ui';
import { PageHeader } from '../../components/PageHeader';
import { styles } from './UtilityScreens.styles';

export function FiltersScreen({
  category,
  onCategory,
  verified,
  onVerified,
  sort,
  onSort,
  onApply,
  onReset,
}: {
  category: string;
  onCategory: (value: string) => void;
  verified: boolean;
  onVerified: (value: boolean) => void;
  sort: string;
  onSort: (value: string) => void;
  onApply: () => void;
  onReset: () => void;
}) {
  return (
    <Screen contentStyle={styles.content}>
      <PageHeader title="A few good filters" onBack={onApply} />
      <Text style={styles.label}>LAND TYPE</Text>
      <View style={styles.chips}>
        {['All', 'Agricultural', 'Residential', 'Commercial', 'Farmhouse'].map(
          value => (
            <CategoryChip
              key={value}
              label={value === 'All' ? 'All land' : value}
              selected={category === value}
              onPress={() => onCategory(value)}
            />
          ),
        )}
      </View>
      <Text style={[styles.label, { marginTop: 18 }]}>PRICE RANGE</Text>
      <View style={styles.range}>
        <Text style={styles.rangeItem}>₹ 0</Text>
        <Text style={styles.rangeDash}>—</Text>
        <Text style={styles.rangeItem}>₹ 2 Cr+</Text>
      </View>
      <View style={styles.track}>
        <View style={styles.fill} />
        <View style={styles.knobA} />
        <View style={styles.knobB} />
      </View>
      <View style={styles.switchRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.switchTitle}>Verified listings only</Text>
          <Text style={styles.switchHint}>Reviewed ownership details</Text>
        </View>
        <Switch
          value={verified}
          onValueChange={onVerified}
          trackColor={{ false: '#D4DAD5', true: colors.primaryLight }}
          thumbColor="#fff"
        />
      </View>
      <Text style={[styles.label, { marginTop: 15 }]}>SORT BY</Text>
      <View style={styles.chips}>
        {['Recommended', 'Price: low to high', 'Price: high to low'].map(
          value => (
            <CategoryChip
              key={value}
              label={value}
              selected={sort === value}
              onPress={() => onSort(value)}
            />
          ),
        )}
      </View>
      <View style={styles.buttons}>
        <PrimaryButton
          title="Reset"
          outline
          onPress={onReset}
          style={{ flex: 1 }}
        />
        <PrimaryButton
          title="Show places"
          tone="gold"
          onPress={onApply}
          style={{ flex: 2 }}
        />
      </View>
    </Screen>
  );
}
