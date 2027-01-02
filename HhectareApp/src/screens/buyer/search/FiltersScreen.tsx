import { usePreferences } from '../../../context/Preferences';
import { useStyles } from '../../../theme/useStyles';
import { browseCategories } from './filterProperties';
import { PriceRangeControl } from './PriceRangeControl';
import { ALL_PRICES, PriceRange } from './priceRange';
import React, { useState } from 'react';
import { Switch, Text, View } from 'react-native';
import { colors } from '../../../theme';

import { CategoryChip, PrimaryButton, Screen } from '../../../components/ui';
import { PageHeader } from '../../../components/layout/PageHeader';
import { styles as baseStyles } from './FiltersScreen.styles';

type Filters = {
  category: string;
  verified: boolean;
  sort: string;
  priceRange: PriceRange;
};
export function FiltersScreen({
  initial,
  onApply,
  onBack,
}: {
  initial: Filters;
  onApply: (filters: Filters) => void;
  onBack: () => void;
}) {
  const { t } = usePreferences();
  const styles = useStyles(baseStyles);
  const [range, setRange] = useState(initial.priceRange);
  const [category, onCategory] = useState(initial.category);
  const [verified, onVerified] = useState(initial.verified);
  const [sort, onSort] = useState(initial.sort);
  function onReset() {
    setRange(ALL_PRICES);
    onCategory('All');
    onVerified(false);
    onSort('Recommended');
  }
  return (
    <Screen contentStyle={styles.content}>
      <PageHeader title={t('A few good filters')} onBack={onBack} />
      <Text style={styles.label}>{t('LAND TYPE')}</Text>
      <View style={styles.chips}>
        {browseCategories.map(value => (
          <CategoryChip
            key={value}
            label={value === 'All' ? t('All land') : value}
            selected={category === value}
            onPress={() => onCategory(value)}
          />
        ))}
      </View>
      <Text style={[styles.label, styles.priceLabel]}>{t('PRICE RANGE')}</Text>
      <PriceRangeControl range={range} onChange={setRange} />
      <View style={styles.switchRow}>
        <View style={styles.flexItem}>
          <Text style={styles.switchTitle}>{t('Verified listings only')}</Text>
          <Text style={styles.switchHint}>
            {t('Reviewed ownership details')}
          </Text>
        </View>
        <Switch
          value={verified}
          onValueChange={onVerified}
          trackColor={{ false: '#D4DAD5', true: colors.primaryLight }}
          thumbColor="#fff"
        />
      </View>
      <Text style={[styles.label, styles.sortLabel]}>{t('SORT BY')}</Text>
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
          title={t('Reset')}
          outline
          onPress={onReset}
          style={styles.flexItem}
        />
        <PrimaryButton
          title={t('Show places')}
          tone="gold"
          disabled={range.max !== null && range.min > range.max}
          onPress={() =>
            onApply({ priceRange: range, category, verified, sort })
          }
          style={styles.applyButton}
        />
      </View>
    </Screen>
  );
}
