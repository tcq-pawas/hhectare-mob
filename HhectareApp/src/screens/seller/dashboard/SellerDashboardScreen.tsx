import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useMarketplace } from '../../../context/MarketplaceContext';
import { useAuth } from '../../../context/AuthContext';
import { AppRoute } from '../../../navigation/routes';
import {
  PrimaryButton,
  Screen,
  SectionHeading,
  StatCard,
  StatusPill,
} from '../../../components/ui';
import { PageHeader } from '../../../components/layout/PageHeader';
import { styles } from './SellerDashboardScreen.styles';

export function SellerDashboardScreen({
  navigate,
  onSelectProperty,
  onSelectEnquiry,
}: {
  navigate: (route: AppRoute) => void;
  onSelectProperty: (id: string) => void;
  onSelectEnquiry: (id: string) => void;
}) {
  const { properties, enquiries } = useMarketplace();
  const { user } = useAuth();
  const active = properties.filter(item => item.status === 'Active');
  return (
    <Screen contentStyle={styles.content}>
      <PageHeader
        title="Your land, your way"
        onAction={() => navigate('Notifications')}
        actionIcon="bell"
        actionLabel="Notifications"
      />
      <Text style={styles.eyebrow}>
        {user?.role === 'Agent' ? 'YOUR AGENT SPACE' : 'YOUR SELLER SPACE'}
      </Text>
      <Text style={styles.title}>Hello, {user?.name || 'there'}!</Text>
      <Text style={styles.subtitle}>
        {properties.length
          ? 'Your listings are finding the right people.'
          : 'Add your first listing to get started.'}
      </Text>
      <View style={styles.stats}>
        <StatCard
          value={String(active.length).padStart(2, '0')}
          label="Active listings"
        />
        <StatCard
          value={String(enquiries.length).padStart(2, '0')}
          label="Enquiries"
        />
      </View>
      <Pressable style={styles.kyc} onPress={() => navigate('Kyc')}>
        <Text style={styles.kycMark}>✓</Text>
        <View style={styles.column}>
          <Text style={styles.kycTitle}>
            A little more trust goes a long way.
          </Text>
          <Text style={styles.kycBody}>
            Verify your profile so buyers know it’s really you.
          </Text>
        </View>
        <Text style={styles.kycAction}>VERIFY →</Text>
      </Pressable>
      <SectionHeading
        eyebrow="YOUR MARKETPLACE"
        title="Your land, at a glance"
        action="All listings"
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
        eyebrow="A GOOD CONVERSATION STARTS HERE"
        title="Recent enquiries"
        action="See all"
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
