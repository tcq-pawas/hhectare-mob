import { colors } from '../../theme';
import { usePreferences } from '../../context/Preferences';
import { SideMenu } from './SideMenu';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LineIcon } from '../ui/LineIcon';

import { UserRole } from '../../types';
import { AppRoute, tabsByRole } from '../../navigation/routes';

const activeInk = '#10382A';
export function BottomTabs({
  role,
  active,
  onNavigate,
}: {
  role: UserRole;
  active: AppRoute;
  onNavigate: (route: AppRoute) => void;
}) {
  const { t } = usePreferences();

  const [open, setOpen] = React.useState(false);
  const tabs = tabsByRole[role];
  const inMenu = open || !tabs.some(tab => tab.route === active);
  return (
    <>
      <View style={styles.tabs}>
        {tabs.map(tab => {
          const selected = !open && tab.route === active;
          return (
            <Pressable
              key={tab.route}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              accessibilityLabel={t(tab.label)}
              onPress={() => onNavigate(tab.route)}
              style={[styles.tab, selected && styles.selected]}
            >
              <LineIcon
                name={tab.icon}
                size={21}
                color={selected ? activeInk : 'white'}
                strokeWidth={selected ? 2.2 : 1.8}
              />
              <Text style={[styles.label, selected && styles.selectedLabel]}>
                {t(tab.label)}
              </Text>
            </Pressable>
          );
        })}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('Open menu')}
          accessibilityState={{ expanded: open, selected: inMenu }}
          onPress={() => setOpen(true)}
          style={[styles.tab, inMenu && styles.selected]}
        >
          <LineIcon
            name="menu"
            size={21}
            color={inMenu ? activeInk : 'white'}
            strokeWidth={inMenu ? 2.2 : 1.8}
          />
          <Text style={[styles.label, inMenu && styles.selectedLabel]}>
            {t('Menu')}
          </Text>
        </Pressable>
      </View>
      {open && (
        <SideMenu
          navigate={onNavigate}
          active={active}
          close={() => setOpen(false)}
        />
      )}
    </>
  );
}
const styles = StyleSheet.create({
  tabs: {
    flexDirection: 'row',
    marginHorizontal: 12,
    marginTop: 6,
    marginBottom: 9,
    paddingHorizontal: 7,
    paddingVertical: 7,
    gap: 2,
    borderRadius: 24,
    backgroundColor: colors.primary,
    elevation: 4,
    shadowColor: '#001D14',
    shadowOpacity: 0.13,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 4 },
  },
  tab: {
    flex: 1,
    minHeight: 52,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  selected: { backgroundColor: '#D6EFDF' },
  selectedLabel: { color: activeInk, fontWeight: '700' },
  label: {
    fontSize: 11,
    fontWeight: '600',
    color: 'white',
    textAlign: 'center',
  },
});
