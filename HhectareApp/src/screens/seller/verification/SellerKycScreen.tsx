import { usePreferences } from '../../../context/Preferences';
import { useStyles } from '../../../theme/useStyles';
import React from 'react';
import { Alert, Text, View } from 'react-native';
import { AppRoute } from '../../../navigation/routes';
import { PrimaryButton, Screen } from '../../../components/ui';
import { PageHeader } from '../../../components/layout/PageHeader';
import { styles as baseStyles } from './SellerKycScreen.styles';

export function SellerKycScreen({
  navigate,
}: {
  navigate: (route: AppRoute) => void;
}) {
  const { t } = usePreferences();
  const styles = useStyles(baseStyles);
  return (
    <Screen contentStyle={styles.content}>
      <PageHeader
        title={t('Build a little trust')}
        onBack={() => navigate('Profile')}
      />
      <Text style={styles.intro}>
        {t('A verified profile helps good buyers feel at home.')}
      </Text>
      <View style={styles.hero}>
        <Text style={styles.spark}>✦</Text>
        <Text style={styles.heroTitle}>{t('Your story, verified.')}</Text>
        <Text style={styles.heroBody}>
          {t(
            'A few simple documents help confirm ownership and give buyers more confidence in your listing.',
          )}
        </Text>
      </View>
      {['Aadhaar card', 'PAN card', 'Land ownership document'].map(
        (item, index) => (
          <View key={item} style={styles.document}>
            <Text style={styles.documentIcon}>{index === 2 ? '⌂' : '▤'}</Text>
            <View style={styles.details}>
              <Text style={styles.documentTitle}>{t(item)}</Text>
              <Text style={styles.documentHint}>
                {t(
                  [
                    'Identity check',
                    'Seller verification',
                    'For each land listing',
                  ][index],
                )}
              </Text>
            </View>
            <Text style={styles.needed}>{t('Needed')}</Text>
          </View>
        ),
      )}
      <PrimaryButton
        title={t('Start verification')}
        tone="gold"
        onPress={() =>
          Alert.alert(
            'Coming up next',
            'Secure document upload will connect in the next phase.',
          )
        }
        style={styles.action}
      />
      <Text style={styles.privacy}>
        {t('Your documents stay private and are only used for verification.')}
      </Text>
    </Screen>
  );
}
