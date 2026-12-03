import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { colors } from '../../theme';
import { AppRoute } from '../../navigation/routes';
import { Screen } from '../../components/ui';
import { PageHeader } from '../../components/PageHeader';
import { styles } from './ProfileScreen.styles';

export function ProfileScreen({
  navigate,
  onSignOut,
}: {
  navigate: (route: AppRoute) => void;
  onSignOut: () => void;
}) {
  const { user, isAuthenticated } = useAuth();
  const role = user?.role ?? 'Buyer';
  return (
    <Screen contentStyle={styles.content}>
      <PageHeader title="A little about you" />
      <View style={styles.hero}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {user?.name?.[0]?.toUpperCase() ?? 'H'}
          </Text>
        </View>
        <Text style={styles.name}>{user?.name ?? 'Your Hhectare account'}</Text>
        <Text style={styles.email}>
          {user
            ? user.email.endsWith('@phone.hhectare.local')
              ? user.phone
              : user.email
            : 'Sign in to keep your saved plots and enquiries together.'}
        </Text>
        {isAuthenticated && (
          <Text style={styles.tag}>✦ {role.toUpperCase()} ACCOUNT</Text>
        )}
      </View>
      {(role === 'Seller'
        ? [
            ['▧', 'My listings', 'Listings'],
            ['✓', 'Verification', 'Kyc'],
            ['✦', 'Plans and reach', 'Plans'],
          ]
        : [
            ['♡', 'Saved places', 'Saved'],
            ['▤', 'My enquiries', 'BuyerEnquiries'],
            ['♧', 'Notifications', 'Notifications'],
          ]
      ).map(([icon, label, route]) => (
        <Menu
          key={label}
          icon={icon}
          label={label}
          onPress={() => navigate(route as AppRoute)}
        />
      ))}
      {!isAuthenticated && (
        <Menu
          icon="↪"
          label="Login or Sign Up"
          onPress={() => navigate('UnifiedLogin')}
        />
      )}
      <Menu
        icon="?"
        label="A hand when you need it"
        onPress={() => navigate('Help')}
      />
      {isAuthenticated && (
        <Menu icon="↗" label="Sign out" danger onPress={onSignOut} />
      )}
    </Screen>
  );
}
function Menu({
  icon,
  label,
  onPress,
  danger = false,
}: {
  icon: string;
  label: string;
  onPress: () => void;
  danger?: boolean;
}) {
  return (
    <Pressable onPress={onPress} style={styles.menu}>
      <Text style={[styles.menuIcon, danger && { color: colors.error }]}>
        {icon}
      </Text>
      <Text style={[styles.menuLabel, danger && { color: colors.error }]}>
        {label}
      </Text>
      <Text style={styles.chevron}>›</Text>
    </Pressable>
  );
}
