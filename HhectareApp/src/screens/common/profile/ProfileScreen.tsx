import { useStyles, useForeground } from '../../../theme/useStyles';
import { ProfileAvatar } from '../../../components/ui/ProfileAvatar';
import { LineIcon } from '../../../components/ui/LineIcon';
import type { LineIconName } from '../../../components/ui/LineIcon';
import React, { useState } from 'react';
import { Field, PrimaryButton } from '../../../components/ui';
import { ProfilePhotoPicker } from '../../auth/ProfilePhotoPicker';
import type { ProfilePhoto, AuthUser } from '../../../services/api/auth';
import { usePreferences } from '../../../context/Preferences';
import { Pressable, Text, View } from 'react-native';
import { useAuth } from '../../../context/AuthContext';
import { colors } from '../../../theme';
import { AppRoute } from '../../../navigation/routes';
import { Screen } from '../../../components/ui';
import { PageHeader } from '../../../components/layout/PageHeader';
import { styles as baseStyles } from './ProfileScreen.styles';

export function ProfileScreen({
  navigate,
  onSignOut,
}: {
  navigate: (route: AppRoute) => void;
  onSignOut: () => void;
}) {
  const styles = useStyles(baseStyles);
  const { user, isAuthenticated } = useAuth();
  const [editing, setEditing] = useState(false);
  const { t } = usePreferences();
  if (editing && user)
    return <EditProfile user={user} close={() => setEditing(false)} />;
  const role = user?.role ?? 'Buyer';
  return (
    <Screen contentStyle={styles.content}>
      <PageHeader title={t('A little about you')} />
      <View style={styles.hero}>
        <ProfileAvatar uri={user?.profile_photo} />
        <Text style={styles.name}>
          {user?.name ?? t('Your Hhectare account')}
        </Text>
        <Text style={styles.email}>
          {user
            ? !user.email || user.email.endsWith('@phone.hhectare.local')
              ? user.phone
              : user.email
            : t('Sign in to keep your saved plots and enquiries together.')}
        </Text>
        {isAuthenticated && (
          <Text style={styles.tag}>
            {t(role).toUpperCase()} {t('ACCOUNT')}
          </Text>
        )}
      </View>
      {user && (
        <PrimaryButton
          title={t('Edit profile')}
          outline
          onPress={() => setEditing(true)}
        />
      )}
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
          label={t('Login or Sign Up')}
          onPress={() => navigate('UnifiedLogin')}
        />
      )}
      <Menu
        icon="help"
        label={t('A hand when you need it')}
        onPress={() => navigate('Help')}
      />
      {isAuthenticated && (
        <Menu icon="logout" label={t('Sign out')} danger onPress={onSignOut} />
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
  const { t } = usePreferences();
  const styles = useStyles(baseStyles);
  const ink = useForeground();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t(label)}
      onPress={onPress}
      style={styles.menu}
    >
      <View style={styles.menuIcon}>
        <LineIcon
          name={icon}
          size={21}
          color={ink(danger ? colors.error : colors.primary)}
        />
      </View>
      <Text style={[styles.menuLabel, danger && { color: colors.error }]}>
        {t(label)}
      </Text>
      <LineIcon name="next" size={18} color={ink(colors.textMuted)} />
    </Pressable>
  );
}

function EditProfile({ user, close }: { user: AuthUser; close: () => void }) {
  const { t } = usePreferences();
  const styles = useStyles(baseStyles);
  const { saveProfile } = useAuth();
  const [name, setName] = useState(user.name);
  const [photo, setPhoto] = useState<ProfilePhoto | null>();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const original = user.profile_photo
    ? { uri: user.profile_photo, name: 'profile.jpg', type: 'image/jpeg' }
    : undefined;
  async function save() {
    if (busy) return;
    setBusy(true);
    setFailed(false);
    try {
      await saveProfile(name.trim(), photo);
      close();
    } catch {
      setFailed(true);
      setBusy(false);
    }
  }
  return (
    <Screen contentStyle={styles.content}>
      <PageHeader title={t('Edit profile')} onBack={busy ? undefined : close} />
      <ProfilePhotoPicker
        photo={photo === undefined ? original : photo ?? undefined}
        onChange={value => setPhoto(value ?? null)}
        disabled={busy}
      />
      <Field label={t('Full Name')} value={name} onChangeText={setName} />
      {failed && (
        <Text style={styles.error}>
          {t('Could not save changes. Please try again.')}
        </Text>
      )}
      <PrimaryButton
        title={t('Save changes')}
        onPress={save}
        loading={busy}
        disabled={name.trim().length < 2 || name.trim().length > 150}
      />
    </Screen>
  );
}
