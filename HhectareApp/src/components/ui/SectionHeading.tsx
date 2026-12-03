import React from 'react';
import {
  Image,
  ImageBackground,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { Property } from '../../types';
import { styles } from './SectionHeading.styles';

export function SectionHeading({
  eyebrow,
  title,
  action,
  onAction,
}: {
  eyebrow?: string;
  title: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.sectionHead}>
      {
        <View>
          {eyebrow && (
            <Text style={styles.eyebrow}>{eyebrow.toUpperCase()}</Text>
          )}
          <Text style={styles.sectionTitle}>{title}</Text>
        </View>
      }
      {action && (
        <Pressable onPress={onAction} hitSlop={10}>
          <Text style={styles.sectionAction}>{action} ↗</Text>
        </Pressable>
      )}
    </View>
  );
}
