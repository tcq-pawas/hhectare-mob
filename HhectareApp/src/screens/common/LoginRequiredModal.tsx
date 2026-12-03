import React from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { PrimaryButton } from '../../components/ui';
import { styles } from './LoginRequiredModal.styles';

export function LoginRequiredModal({
  visible,
  onLogin,
  onDismiss,
}: {
  visible: boolean;
  onLogin: () => void;
  onDismiss: () => void;
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onDismiss}
    >
      <Pressable style={styles.backdrop} onPress={onDismiss}>
        <Pressable
          style={styles.sheet}
          onPress={event => event.stopPropagation()}
        >
          <View style={styles.iconWrap}>
            <Text style={styles.icon}>⌖</Text>
          </View>
          <Text style={styles.title}>Keep the good places close.</Text>
          <Text style={styles.copy}>
            Login or sign up with your email or mobile number to save properties
            or purchase land.
          </Text>
          <PrimaryButton
            title="Login / Sign Up"
            tone="gold"
            onPress={onLogin}
            style={styles.primary}
          />
          <PrimaryButton
            title="Continue Browsing"
            outline
            onPress={onDismiss}
            style={styles.secondary}
          />
        </Pressable>
      </Pressable>
    </Modal>
  );
}
