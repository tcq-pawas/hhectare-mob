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

export function NotificationsScreen({
  navigate,
}: {
  navigate: (route: AppRoute) => void;
}) {
  const [read, setRead] = useState(false);
  return (
    <Screen contentStyle={styles.content}>
      <PageHeader
        title="Little updates"
        action="Mark all read"
        onAction={() => setRead(true)}
        onBack={() => navigate('Profile')}
      />
      <Text style={styles.body}>A few things worth knowing about.</Text>
      {[
        'A new enquiry is waiting for you',
        'A place you saved has a new detail',
        'Your listing has been reviewed',
      ].map((item, index) => (
        <View key={item} style={[styles.notice, read && styles.noticeRead]}>
          <View style={styles.noticeIcon}>
            <Text style={styles.noticeGlyph}>{['▤', '♡', '✓'][index]}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.noticeTitle}>{item}</Text>
            <Text style={styles.noticeSub}>
              {
                [
                  'The orchard at Mulshi · 12 minutes ago',
                  'Quiet acres by the lake · Yesterday',
                  'Your land listing is now live · Monday',
                ][index]
              }
            </Text>
          </View>
          {!read && index === 0 && <View style={styles.unread} />}
        </View>
      ))}
    </Screen>
  );
}
