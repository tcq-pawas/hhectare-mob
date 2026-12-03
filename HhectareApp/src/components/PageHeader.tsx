import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BrandMark } from './ui';
import { colors } from '../theme';
import { AppRoute, tabsByRole } from '../navigation/routes';

export function PageHeader({
  title,
  onBack,
  action,
  onAction,
}: {
  title: string;
  onBack?: () => void;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.row}>
      {onBack ? (
        <Pressable onPress={onBack} style={styles.back}>
          <Text style={styles.backText}>‹</Text>
        </Pressable>
      ) : (
        <BrandMark compact />
      )}
      <Text style={styles.title}>{title}</Text>
      {action ? (
        <Pressable onPress={onAction} style={styles.action}>
          <Text style={styles.actionText}>{action}</Text>
        </Pressable>
      ) : (
        <View style={styles.spacer} />
      )}
    </View>
  );
}

export function BottomTabs({
  role,
  active,
  onNavigate,
}: {
  role: 'Buyer' | 'Seller';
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
          >
            {selected && <View style={styles.indicator} />}
            <Text style={[styles.icon, selected && styles.iconSelected]}>
              {tab.icon}
            </Text>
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
  row: {
    minHeight: 49,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  back: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: '#fff',
  },
  backText: { color: colors.primary, fontSize: 28, lineHeight: 30 },
  title: {
    flex: 1,
    textAlign: 'center',
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
  },
  action: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  actionText: { color: colors.primaryLight, fontSize: 10, fontWeight: '800' },
  spacer: { width: 44 },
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
  icon: { color: '#89938C', fontSize: 20, lineHeight: 25 },
  iconSelected: { color: colors.primary },
  label: { color: '#89938C', fontSize: 8, fontWeight: '600' },
  labelSelected: { color: colors.primary, fontWeight: '800' },
});
