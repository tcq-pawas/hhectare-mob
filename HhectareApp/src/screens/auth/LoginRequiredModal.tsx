import { usePreferences } from '../../context/Preferences';
import { useStyles } from '../../theme/useStyles';
import React from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { PrimaryButton } from '../../components/ui';
import { styles as baseStyles } from './LoginRequiredModal.styles';

export function LoginRequiredModal({
  visible,
  onLogin,
  onDismiss,
}: {
  visible: boolean;
  onLogin: () => void;
  onDismiss: () => void;
}) {
  const { t } = usePreferences();
  const styles = useStyles(baseStyles);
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
          <Text style={styles.title}>{t('Keep the good places close.')}</Text>
          <Text style={styles.copy}>
            {t(
              'Login or sign up with your email or mobile number to save properties or purchase land.',
            )}
          </Text>
          <PrimaryButton
            title={t('Login / Sign Up')}
            tone="gold"
            onPress={onLogin}
            style={styles.primary}
          />
          <PrimaryButton
            title={t('Continue Browsing')}
            outline
            onPress={onDismiss}
            style={styles.secondary}
          />
        </Pressable>
      </Pressable>
    </Modal>
  );
}
