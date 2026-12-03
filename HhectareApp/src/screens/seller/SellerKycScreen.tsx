import React from 'react';
import { Alert, Text, View } from 'react-native';
import { AppRoute } from '../../navigation/routes';
import { colors } from '../../theme';
import { PrimaryButton, Screen } from '../../components/ui';
import { PageHeader } from '../../components/PageHeader';
import { styles } from './SellerToolsScreens.styles';

export function SellerKycScreen({
  navigate,
}: {
  navigate: (route: AppRoute) => void;
}) {
  return (
    <Screen contentStyle={styles.content}>
      <PageHeader
        title="Build a little trust"
        onBack={() => navigate('Profile')}
      />
      <Text style={styles.intro}>
        A verified profile helps good buyers feel at home.
      </Text>
      <View style={styles.hero}>
        <Text style={styles.spark}>✦</Text>
        <Text style={styles.heroTitle}>Your story, verified.</Text>
        <Text style={styles.heroBody}>
          A few simple documents help confirm ownership and give buyers more
          confidence in your listing.
        </Text>
      </View>
      {['Aadhaar card', 'PAN card', 'Land ownership document'].map(
        (item, index) => (
          <View key={item} style={styles.document}>
            <Text style={styles.documentIcon}>{index === 2 ? '⌂' : '▤'}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.documentTitle}>{item}</Text>
              <Text style={styles.documentHint}>
                {
                  [
                    'Identity check',
                    'Seller verification',
                    'For each land listing',
                  ][index]
                }
              </Text>
            </View>
            <Text style={styles.needed}>Needed</Text>
          </View>
        ),
      )}
      <PrimaryButton
        title="Start verification"
        tone="gold"
        onPress={() =>
          Alert.alert(
            'Coming up next',
            'Secure document upload will connect in the next phase.',
          )
        }
        style={{ marginTop: 18 }}
      />
      <Text style={styles.privacy}>
        Your documents stay private and are only used for verification.
      </Text>
    </Screen>
  );
}
