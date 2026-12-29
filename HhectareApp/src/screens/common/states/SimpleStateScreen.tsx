import React from 'react';
import { AppRoute } from '../../../navigation/routes';
import { EmptyState, Screen } from '../../../components/ui';
import { PageHeader } from '../../../components/layout/PageHeader';
import { styles } from './SimpleStateScreen.styles';

export function SimpleStateScreen({
  kind,
  navigate,
}: {
  kind: 'offline' | 'empty';
  navigate: (route: AppRoute) => void;
}) {
  return (
    <Screen contentStyle={styles.content}>
      <PageHeader
        title={kind === 'offline' ? 'A little pause' : 'A fresh start'}
      />
      <EmptyState
        icon={kind === 'offline' ? 'offline' : 'home'}
        title={
          kind === 'offline' ? 'The signal wandered off' : 'A place to begin'
        }
        subtitle={
          kind === 'offline'
            ? 'Check your connection and we’ll bring the good places back.'
            : 'There’s nothing here just yet. When the time is right, we’ll be ready.'
        }
        action={kind === 'offline' ? 'Try again' : 'Explore land'}
        onAction={() => navigate('BuyerHome')}
      />
    </Screen>
  );
}
