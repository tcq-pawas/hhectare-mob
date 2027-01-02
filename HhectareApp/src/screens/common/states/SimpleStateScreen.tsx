import { usePreferences } from '../../../context/Preferences';
import { useStyles } from '../../../theme/useStyles';
import React from 'react';
import { AppRoute } from '../../../navigation/routes';
import { EmptyState, Screen } from '../../../components/ui';
import { PageHeader } from '../../../components/layout/PageHeader';
import { styles as baseStyles } from './SimpleStateScreen.styles';

export function SimpleStateScreen({
  kind,
  navigate,
}: {
  kind: 'offline' | 'empty';
  navigate: (route: AppRoute) => void;
}) {
  const { t } = usePreferences();
  const styles = useStyles(baseStyles);
  return (
    <Screen contentStyle={styles.content}>
      <PageHeader
        title={kind === 'offline' ? t('A little pause') : t('A fresh start')}
      />
      <EmptyState
        icon={kind === 'offline' ? 'offline' : 'home'}
        title={
          kind === 'offline'
            ? t('The signal wandered off')
            : t('A place to begin')
        }
        subtitle={
          kind === 'offline'
            ? t('Check your connection and we’ll bring the good places back.')
            : t(
                'There’s nothing here just yet. When the time is right, we’ll be ready.',
              )
        }
        action={kind === 'offline' ? t('Try again') : t('Explore land')}
        onAction={() => navigate('BuyerHome')}
      />
    </Screen>
  );
}
