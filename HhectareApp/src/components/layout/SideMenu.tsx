import { usePreferences } from '../../context/Preferences';
import { useStyles, useForeground } from '../../theme/useStyles';

import React from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { X, SunMoon, Languages } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { AppRoute, tabsByRole, Tab } from '../../navigation/routes';
import { LineIcon } from '../ui/LineIcon';
import { colors } from '../../theme';
import { styles as localStyles } from './HomeHeader.styles';

export function SideMenu({
  navigate,
  active,
  close,
}: {
  navigate: (route: AppRoute) => void;
  active: AppRoute;
  close: () => void;
}) {
  const { t, dark, hindi, change } = usePreferences();
  const s = useStyles(localStyles);
  const ink = useForeground();
  const { user, isAuthenticated } = useAuth();
  const tabs = tabsByRole[user?.role ?? 'Buyer'];
  const role = user?.role ?? 'Buyer';
  const go = (route: AppRoute) => {
    close();
    if (route !== active) navigate(route);
  };
  const rows: Tab[] = [
    tabs[0],
    { label: 'Buy', route: 'Search', icon: 'buy' },
    { label: 'Sell', route: 'Sell', icon: 'sell' },
    { label: 'Agents', route: 'Agents', icon: 'agents' },
    { label: 'Contact', route: 'Contact', icon: 'contact' },
    { label: 'Profile', route: 'Profile', icon: 'profile' },
    ...(!isAuthenticated
      ? [
          {
            label: 'Login or sign up',
            route: 'UnifiedLogin',
            icon: 'login',
          } as const,
        ]
      : []),
    ...tabs.slice(1).filter(item => item.route !== 'Search'),
    { label: 'Notifications', route: 'Notifications', icon: 'bell' },
    { label: 'Help & support', route: 'Help', icon: 'help' },
  ];
  return (
    <Modal transparent visible onRequestClose={close} animationType="fade">
      <View style={s.scrim}>
        <Pressable
          style={s.backdrop}
          onPress={close}
          accessibilityLabel={t('Dismiss menu')}
          accessibilityRole="button"
        />
        <SafeAreaView style={s.drawer} accessibilityViewIsModal>
          <View style={s.intro}>
            <View style={s.top}>
              <Text style={s.logo}>Hhectare</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('Close menu')}
                style={s.close}
                onPress={close}
              >
                <X size={22} color="white" />
              </Pressable>
            </View>
            <Text style={s.name} numberOfLines={1}>
              {user?.name || t('Welcome')}
            </Text>
            <Text style={s.role}>
              {isAuthenticated
                ? t(role) + t(' account')
                : t('Browse land as a guest')}
            </Text>
          </View>
          <ScrollView contentContainerStyle={s.links}>
            {rows.map(({ route, label, icon }) => (
              <Pressable
                key={route}
                accessibilityRole="button"
                accessibilityLabel={t(label)}
                accessibilityState={{ selected: route === active }}
                onPress={() => go(route)}
                style={({ pressed }) => [
                  s.link,
                  (pressed || route === active) && s.active,
                ]}
              >
                <LineIcon name={icon} size={20} />
                <Text style={s.label}>{t(label)}</Text>
                {route !== active && (
                  <LineIcon
                    name="next"
                    size={16}
                    color={ink(colors.textMuted)}
                  />
                )}
              </Pressable>
            ))}
            <View style={s.preferences} testID="drawer-preferences">
              <Choice
                label={t('Appearance')}
                icon={SunMoon}
                options={['Light', 'Dark']}
                second={dark}
                onSelect={value => change({ dark: value })}
              />
              <Choice
                label={t('Language')}
                icon={Languages}
                options={['English', 'हिन्दी']}
                second={hindi}
                onSelect={value => change({ hindi: value })}
              />
            </View>
          </ScrollView>
        </SafeAreaView>
      </View>
    </Modal>
  );
}
function Choice({
  label,
  icon: Icon,
  options,
  second,
  onSelect,
}: {
  label: string;
  icon: typeof SunMoon;
  options: string[];
  second: boolean;
  onSelect: (second: boolean) => void;
}) {
  const { t } = usePreferences();
  const styles = useStyles(localStyles);
  const ink = useForeground();
  return (
    <View style={styles.setting}>
      <View style={styles.settingLabel}>
        <Icon color={ink(colors.primary)} size={18} />
        <Text style={styles.settingText}>{label}</Text>
      </View>
      <View
        style={styles.choices}
        accessibilityRole="radiogroup"
        accessibilityLabel={label}
      >
        {options.map((option, i) => {
          const selected = second === (i === 1);
          return (
            <Pressable
              key={option}
              accessibilityRole="radio"
              accessibilityLabel={t(option)}
              accessibilityState={{ checked: selected }}
              style={[styles.choice, selected && styles.chosen]}
              onPress={() => onSelect(i === 1)}
            >
              <Text style={[styles.option, selected && styles.selected]}>
                {t(option)}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
