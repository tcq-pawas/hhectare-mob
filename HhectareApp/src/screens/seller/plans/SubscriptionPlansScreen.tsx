import { usePreferences } from '../../../context/Preferences';
import { useStyles } from '../../../theme/useStyles';
import React from 'react';
import { Alert, Text, View } from 'react-native';
import { AppRoute } from '../../../navigation/routes';
import { PrimaryButton, Screen } from '../../../components/ui';
import { PageHeader } from '../../../components/layout/PageHeader';
import { styles as baseStyles } from './SubscriptionPlansScreen.styles';

export function SubscriptionPlansScreen({
  navigate,
}: {
  navigate: (route: AppRoute) => void;
}) {
  const { t } = usePreferences();
  const styles = useStyles(baseStyles);
  const plans = [
    {
      name: 'A good beginning',
      price: 'Free',
      features: [
        '1 active listing',
        'Verified owner badge',
        'Direct buyer enquiries',
      ],
    },
    {
      name: 'A little more reach',
      price: '₹999',
      popular: true,
      features: [
        'Up to 5 listings',
        'Priority placement',
        'Weekly performance note',
      ],
    },
    {
      name: 'The Hhectare edit',
      price: '₹2,499',
      features: [
        'Featured listing placement',
        'Unlimited active listings',
        'Dedicated listing support',
      ],
    },
  ];
  return (
    <Screen contentStyle={styles.content}>
      <PageHeader
        title={t('A plan for every place')}
        onBack={() => navigate('Profile')}
      />
      <Text style={styles.intro}>
        {t('Find the right way to bring your land to life.')}
      </Text>
      {plans.map(plan => (
        <View
          key={plan.name}
          style={[styles.plan, plan.popular && styles.popular]}
        >
          {plan.popular && (
            <Text style={styles.badge}>{t('A LITTLE EXTRA ✦')}</Text>
          )}
          <Text style={styles.planName}>{t(plan.name)}</Text>
          <Text style={styles.price}>
            {t(plan.price)}
            <Text style={styles.per}>
              {plan.price === 'Free' ? '  / always' : '  / month'}
            </Text>
          </Text>
          {plan.features.map(feature => (
            <Text key={feature} style={styles.feature}>
              ✓ {t(feature)}
            </Text>
          ))}
          <PrimaryButton
            title={
              plan.price === 'Free'
                ? t('Your current plan')
                : t('Choose this plan')
            }
            tone={plan.popular ? 'gold' : 'green'}
            outline={plan.price === 'Free'}
            onPress={() =>
              Alert.alert(
                'Plans',
                'Subscription checkout will be connected later.',
              )
            }
            style={styles.action}
          />
        </View>
      ))}
    </Screen>
  );
}
