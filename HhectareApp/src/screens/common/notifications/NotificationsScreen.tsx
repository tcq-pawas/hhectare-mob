import { LineIcon } from '../../../components/ui/LineIcon';
import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { colors } from '../../../theme';
import { AppRoute } from '../../../navigation/routes';
import { Screen } from '../../../components/ui';
import { PageHeader } from '../../../components/layout/PageHeader';
import { styles } from './NotificationsScreen.styles';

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
            <LineIcon
              name={(['enquiries', 'heart', 'verified'] as const)[index]}
              color={colors.primary}
            />
          </View>
          <View style={styles.message}>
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
