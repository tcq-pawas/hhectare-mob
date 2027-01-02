import { useMarketplace } from '../../../context/MarketplaceContext';
import { usePreferences } from '../../../context/Preferences';
import { useStyles, useForeground } from '../../../theme/useStyles';
import { LineIcon } from '../../../components/ui/LineIcon';
import React from 'react';
import { Text, View } from 'react-native';
import { colors } from '../../../theme';
import { Screen } from '../../../components/ui';
import { PageHeader } from '../../../components/layout/PageHeader';
import { styles as baseStyles } from './NotificationsScreen.styles';

export function NotificationsScreen({ onBack }: { onBack: () => void }) {
  const { t } = usePreferences();
  const styles = useStyles(baseStyles);
  const ink = useForeground();
  const { notificationsRead: read, markRead } = useMarketplace();
  return (
    <Screen contentStyle={styles.content}>
      <PageHeader
        title={t('Little updates')}
        action={t('Mark all read')}
        onAction={markRead}
        onBack={onBack}
      />
      <Text style={styles.body}>{t('A few things worth knowing about.')}</Text>
      {[
        'A new enquiry is waiting for you',
        'A place you saved has a new detail',
        'Your listing has been reviewed',
      ].map((item, index) => (
        <View key={item} style={[styles.notice, read && styles.noticeRead]}>
          <View style={styles.noticeIcon}>
            <LineIcon
              name={(['enquiries', 'heart', 'verified'] as const)[index]}
              color={ink(colors.primary)}
            />
          </View>
          <View style={styles.message}>
            <Text style={styles.noticeTitle}>{t(item)}</Text>
            <Text style={styles.noticeSub}>
              {t(
                [
                  'The orchard at Mulshi · 12 minutes ago',
                  'Quiet acres by the lake · Yesterday',
                  'Your land listing is now live · Monday',
                ][index],
              )}
            </Text>
          </View>
          {!read && index === 0 && <View style={styles.unread} />}
        </View>
      ))}
    </Screen>
  );
}
