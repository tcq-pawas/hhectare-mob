import { usePreferences } from '../../../context/Preferences';
import { useStyles } from '../../../theme/useStyles';
import { MarketplaceScreen as Screen } from '../../../components/ui/Screen';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useMarketplace } from '../../../context/MarketplaceContext';
import { useAuth } from '../../../context/AuthContext';
import { AppRoute } from '../../../navigation/routes';
import {
  PrimaryButton,
  SectionHeading,
  StatCard,
  StatusPill,
} from '../../../components/ui';
import { HomeHeader } from '../../../components/layout/HomeHeader';
import { styles as baseStyles } from './SellerDashboardScreen.styles';

export function SellerDashboardScreen({
  navigate,
  onSelectProperty,
  onSelectEnquiry,
}: {
  navigate: (route: AppRoute) => void;
  onSelectProperty: (id: string) => void;
  onSelectEnquiry: (id: string) => void;
}) {
  const { t } = usePreferences();
  const styles = useStyles(baseStyles);
  const { properties, enquiries } = useMarketplace();
  const { user } = useAuth();
  const active = properties.filter(item => item.status === 'Active');
  return (
    <Screen contentStyle={styles.content}>
      <HomeHeader navigate={navigate} />
      <Text style={styles.eyebrow}>
        {user?.role === 'Agent'
          ? t('YOUR AGENT SPACE')
          : t('YOUR SELLER SPACE')}
      </Text>
      <Text style={styles.title}>
        {t('Hello,')} {user?.name || t('there')}!
      </Text>
      <Text style={styles.subtitle}>
        {properties.length
          ? t('Your listings are finding the right people.')
          : t('Add your first listing to get started.')}
      </Text>
      <View style={styles.stats}>
        <StatCard
          value={String(active.length).padStart(2, '0')}
          label={t('Active listings')}
        />
        <StatCard
          value={String(enquiries.length).padStart(2, '0')}
          label={t('Enquiries')}
        />
      </View>
      <Pressable style={styles.kyc} onPress={() => navigate('Kyc')}>
        <Text style={styles.kycMark}>✓</Text>
        <View style={styles.column}>
          <Text style={styles.kycTitle}>
            {t('A little more trust goes a long way.')}
          </Text>
          <Text style={styles.kycBody}>
            {t('Verify your profile so buyers know it’s really you.')}
          </Text>
        </View>
        <Text style={styles.kycAction}>{t('VERIFY →')}</Text>
      </Pressable>
      <SectionHeading
        eyebrow={t('YOUR MARKETPLACE')}
        title={t('Your land, at a glance')}
        action={t('All listings')}
        onAction={() => navigate('Listings')}
      />
      {active.slice(0, 2).map(item => (
        <Pressable
          key={item.id}
          onPress={() => {
            onSelectProperty(item.id);
            navigate('ListingDetails');
          }}
          style={styles.plot}
        >
          <View style={styles.column}>
            <Text style={styles.plotTitle}>{item.title}</Text>
            <Text style={styles.plotMeta}>
              {item.location} · {item.area}
            </Text>
          </View>
          <StatusPill status={item.status} />
        </Pressable>
      ))}
      <SectionHeading
        eyebrow={t('A GOOD CONVERSATION STARTS HERE')}
        title={t('Recent enquiries')}
        action={t('See all')}
        onAction={() => navigate('SellerEnquiries')}
      />
      {enquiries.slice(0, 2).map(item => (
        <Pressable
          key={item.id}
          onPress={() => {
            onSelectEnquiry(item.id);
            navigate('EnquiryDetail');
          }}
          style={styles.enquiry}
        >
          <View style={styles.column}>
            <Text style={styles.enquiryName}>{item.buyer}</Text>
            <Text style={styles.enquiryPreview} numberOfLines={1}>
              {item.preview}
            </Text>
          </View>
          <StatusPill status={item.status} />
        </Pressable>
      ))}
      <PrimaryButton
        title="＋  Add a new piece of land"
        tone="gold"
        onPress={() => navigate('AddLand')}
        style={styles.action}
      />
    </Screen>
  );
}
