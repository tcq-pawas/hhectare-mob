import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { Menu, X } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { AppRoute, tabsByRole } from '../../navigation/routes';
import { LineIcon } from '../ui/LineIcon';
import { colors } from '../../theme';
import { styles as s } from './HomeHeader.styles';

export function HomeHeader({
  navigate,
}: {
  navigate: (route: AppRoute) => void;
}) {
  const [open, setOpen] = useState(false);
  const { user, isAuthenticated } = useAuth();
  const role = user?.role ?? 'Buyer';
  const tabs = tabsByRole[role];
  const close = () => setOpen(false);
  const go = (route: AppRoute) => {
    close();
    if (route === tabs[0].route) return;
    navigate(route);
  };
  const rows = [
    ...tabs,
    { label: 'Notifications', route: 'Notifications', icon: 'bell' } as const,
    { label: 'Help & support', route: 'Help', icon: 'help' } as const,
  ];
  return (
    <>
      <View style={s.header}>
        <Pressable
          style={s.menu}
          accessibilityLabel="Open menu"
          accessibilityRole="button"
          onPress={() => setOpen(true)}
        >
          <Menu size={23} color={colors.primary} />
        </Pressable>
        <Text style={s.brand} numberOfLines={1} adjustsFontSizeToFit>
          Hhectare
        </Text>
        <Pressable
          accessibilityLabel="Notifications"
          accessibilityRole="button"
          style={s.bell}
          onPress={() => go('Notifications')}
        >
          <LineIcon name="bell" size={21} />
        </Pressable>
        {isAuthenticated ? (
          <Pressable
            accessibilityLabel="My profile"
            accessibilityRole="button"
            onPress={() => go('Profile')}
            style={s.avatar}
          >
            <Text style={s.initial}>
              {user?.name?.trim()[0]?.toUpperCase() || 'H'}
            </Text>
          </Pressable>
        ) : (
          <Pressable
            accessibilityRole="button"
            onPress={() => go('UnifiedLogin')}
            style={s.login}
          >
            <LineIcon name="login" size={16} color="white" />
            <Text style={s.loginText}>Login</Text>
          </Pressable>
        )}
      </View>
      {open && (
        <Modal transparent visible onRequestClose={close} animationType="fade">
          <View style={s.scrim}>
            <Pressable
              style={s.backdrop}
              onPress={close}
              accessibilityLabel="Dismiss menu"
              accessibilityRole="button"
            />
            <SafeAreaView style={s.drawer} accessibilityViewIsModal>
              <View style={s.intro}>
                <View style={s.top}>
                  <Text style={s.logo}>Hhectare</Text>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Close menu"
                    style={s.close}
                    onPress={close}
                  >
                    <X size={22} color="white" />
                  </Pressable>
                </View>
                <Text style={s.name} numberOfLines={1}>
                  {user?.name || 'Welcome'}
                </Text>
                <Text style={s.role}>
                  {isAuthenticated
                    ? role + ' account'
                    : 'Browse land as a guest'}
                </Text>
              </View>
              <ScrollView contentContainerStyle={s.links}>
                {rows.map(({ route, label, icon }, i) => (
                  <Pressable
                    key={route}
                    accessibilityRole="button"
                    accessibilityLabel={label}
                    accessibilityState={{ selected: i === 0 }}
                    onPress={() => go(route)}
                    style={({ pressed }) => [
                      s.link,
                      (pressed || i === 0) && s.active,
                    ]}
                  >
                    <LineIcon name={icon} size={20} />
                    <Text style={s.label}>{label}</Text>
                    {i !== 0 && (
                      <LineIcon
                        name="next"
                        size={16}
                        color={colors.textMuted}
                      />
                    )}
                  </Pressable>
                ))}
                {!isAuthenticated && (
                  <Pressable
                    onPress={() => go('UnifiedLogin')}
                    accessibilityRole="button"
                    style={s.link}
                  >
                    <LineIcon name="login" size={20} />
                    <Text style={s.label}>Login or sign up</Text>
                  </Pressable>
                )}
              </ScrollView>
            </SafeAreaView>
          </View>
        </Modal>
      )}
    </>
  );
}
