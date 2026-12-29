import { LineIcon } from '../../../components/ui/LineIcon';
import type { LineIconName } from '../../../components/ui/LineIcon';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useAuth } from '../../../context/AuthContext';
import { colors } from '../../../theme';
import { AppRoute } from '../../../navigation/routes';
import { Screen } from '../../../components/ui';
import { PageHeader } from '../../../components/layout/PageHeader';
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
          {user?.name ? (
            <Text style={styles.avatarText}>{user.name[0].toUpperCase()}</Text>
          ) : (
            <LineIcon name="profile" size={32} color={colors.primary} />
          )}
        </View>
        <Text style={styles.name}>{user?.name ?? 'Your Hhectare account'}</Text>
        <Text style={styles.email}>
          {user
            ? !user.email || user.email.endsWith('@phone.hhectare.local')
              ? user.phone
              : user.email
            : 'Sign in to keep your saved plots and enquiries together.'}
        </Text>
        {isAuthenticated && (
          <Text style={styles.tag}>{role.toUpperCase()} ACCOUNT</Text>
        )}
      </View>
      {/* TODO: Add dedicated Agent and Investor profile sections once built. */}
      {(role === 'Seller' || role === 'Agent'
        ? ([
            ['listings', 'My listings', 'Listings'],
            ['verified', 'Verification', 'Kyc'],
            ['plans', 'Plans and reach', 'Plans'],
          ] as const)
        : ([
            ['heart', 'Saved places', 'Saved'],
            ['enquiries', 'My enquiries', 'BuyerEnquiries'],
            ['bell', 'Notifications', 'Notifications'],
          ] as const)
      ).map(([icon, label, route]) => (
        <Menu
          key={label}
          icon={icon}
          label={label}
          onPress={() => navigate(route)}
        />
      ))}
      {!isAuthenticated && (
        <Menu
          icon="login"
          label="Login or Sign Up"
          onPress={() => navigate('UnifiedLogin')}
        />
      )}
      <Menu
        icon="help"
        label="A hand when you need it"
        onPress={() => navigate('Help')}
      />
      {isAuthenticated && (
        <Menu icon="logout" label="Sign out" danger onPress={onSignOut} />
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
  icon: LineIconName;
  label: string;
  onPress: () => void;
  danger?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={styles.menu}
    >
      <View style={styles.menuIcon}>
        <LineIcon
          name={icon}
          size={21}
          color={danger ? colors.error : colors.primary}
        />
      </View>
      <Text style={[styles.menuLabel, danger && { color: colors.error }]}>
        {label}
      </Text>
      <LineIcon name="next" size={18} color={colors.textMuted} />
    </Pressable>
  );
}
