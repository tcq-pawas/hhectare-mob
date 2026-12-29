import React from 'react';
import { ScrollView, View } from 'react-native';
import { styles } from './Screen.styles';

export function Screen({
  children,
  scroll = true,
  contentStyle,
}: React.PropsWithChildren<{ scroll?: boolean; contentStyle?: object }>) {
  if (!scroll)
    return <View style={[styles.screen, contentStyle]}>{children}</View>;
  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.screenContent, contentStyle]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  );
}
