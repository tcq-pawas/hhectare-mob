import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LineIcon } from '../ui/LineIcon';
import { colors } from '../../theme';
import { UserRole } from '../../types';
import { AppRoute, tabsByRole } from '../../navigation/routes';

export function BottomTabs({
  role,
  active,
  onNavigate,
}: {
  role: UserRole;
  active: string;
  onNavigate: (route: AppRoute) => void;
}) {
  return (
    <View style={styles.tabs}>
      {tabsByRole[role].map(tab => {
        const selected =
          tab.route === active ||
          (tab.route === 'Search' && active === 'PropertyDetails');
        return (
          <Pressable
            key={tab.route}
            onPress={() => onNavigate(tab.route)}
            style={styles.tab}
            accessibilityRole="button"
            accessibilityLabel={tab.label}
            hitSlop={6}
          >
            {selected && <View style={styles.indicator} />}
            <LineIcon
              name={tab.icon}
              size={20}
              strokeWidth={selected ? 2 : 1.7}
              color={selected ? colors.primary : '#89938C'}
            />
            <Text style={[styles.label, selected && styles.labelSelected]}>
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  tabs: {
    minHeight: 66,
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderTopColor: colors.border,
    borderTopWidth: 1,
    paddingTop: 7,
    paddingBottom: 6,
  },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 1 },
  indicator: {
    position: 'absolute',
    top: -7,
    width: 18,
    height: 2,
    borderRadius: 2,
    backgroundColor: colors.accent,
  },
  label: { color: '#89938C', fontSize: 8, fontWeight: '600' },
  labelSelected: { color: colors.primary, fontWeight: '800' },
});
