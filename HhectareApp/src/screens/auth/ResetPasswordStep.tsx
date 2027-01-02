import { usePreferences } from '../../context/Preferences';
import { useStyles, useForeground } from '../../theme/useStyles';
import React, { ComponentRef, useRef, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { PrimaryButton } from '../../components/ui';
import { getAuthErrorMessage, resetPassword } from '../../services/api/auth';
import { colors } from '../../theme';
import { maskIdentifier, validatePasswordStrength } from './authValidation';
import { styles as baseStyles } from './UnifiedLoginScreen.styles';

export function ResetPasswordStep({
  identifier,
  resetToken,
  onCompleted,
}: {
  identifier: string;
  resetToken: string;
  onCompleted: (message: string) => void;
}) {
  const { t } = usePreferences();
  const styles = useStyles(baseStyles);
  const ink = useForeground();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const confirmRef = useRef<ComponentRef<typeof TextInput>>(null);

  const handleSubmit = async () => {
    if (submitting) return;
    setServerError(null);
    const nextErrors: Record<string, string> = {};
    const pwIssue = validatePasswordStrength(newPassword);
    if (pwIssue) nextErrors.newPassword = pwIssue;
    if (!confirmPassword || newPassword !== confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const response = await resetPassword({
        identifier,
        reset_token: resetToken,
        new_password: newPassword,
        new_password2: confirmPassword,
      });
      onCompleted(
        response.message ||
          t('Password updated. Please log in with your new password.'),
      );
    } catch (error) {
      setServerError(getAuthErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View>
      <View style={styles.pill}>
        <Text style={styles.pillText}>{t('SET NEW PASSWORD')}</Text>
      </View>
      <Text style={styles.title}>{t('Choose a new password')}</Text>
      <Text style={styles.subtitle}>
        {t('Create a strong password for')} {maskIdentifier(identifier)}.
      </Text>

      <Text style={[styles.label, styles.firstLabel]}>{t('New Password')}</Text>
      <View
        style={[
          styles.passwordBox,
          errors.newPassword ? styles.inputError : null,
        ]}
      >
        <TextInput
          value={newPassword}
          onChangeText={text => {
            setNewPassword(text);
            setErrors(current => ({ ...current, newPassword: '' }));
          }}
          placeholder={t('Enter new password')}
          placeholderTextColor={ink(colors.textMuted)}
          secureTextEntry={!showPassword}
          autoCapitalize="none"
          textContentType="newPassword"
          returnKeyType="next"
          onSubmitEditing={() => confirmRef.current?.focus()}
          editable={!submitting}
          accessibilityLabel={t('New Password')}
          style={styles.passwordInput}
        />
        <Pressable
          onPress={() => setShowPassword(current => !current)}
          accessibilityRole="button"
          accessibilityLabel={
            showPassword ? t('Hide password') : t('Show password')
          }
          style={styles.showButton}
        >
          <Text style={styles.showText}>
            {showPassword ? t('Hide') : t('Show')}
          </Text>
        </Pressable>
      </View>
      {errors.newPassword ? (
        <Text style={styles.fieldError}>{t(errors.newPassword)}</Text>
      ) : (
        <Text style={styles.hintText}>
          {t('Minimum 8 characters, with at least 1 letter and 1 number.')}
        </Text>
      )}

      <Text style={styles.label}>{t('Confirm New Password')}</Text>
      <View
        style={[
          styles.passwordBox,
          errors.confirmPassword ? styles.inputError : null,
        ]}
      >
        <TextInput
          ref={confirmRef}
          value={confirmPassword}
          onChangeText={text => {
            setConfirmPassword(text);
            setErrors(current => ({ ...current, confirmPassword: '' }));
          }}
          placeholder={t('Re-enter new password')}
          placeholderTextColor={ink(colors.textMuted)}
          secureTextEntry={!showConfirm}
          autoCapitalize="none"
          textContentType="newPassword"
          returnKeyType="done"
          onSubmitEditing={handleSubmit}
          editable={!submitting}
          accessibilityLabel={t('Confirm New Password')}
          style={styles.passwordInput}
        />
        <Pressable
          onPress={() => setShowConfirm(current => !current)}
          accessibilityRole="button"
          accessibilityLabel={
            showConfirm
              ? t('Hide confirm password')
              : t('Show confirm password')
          }
          style={styles.showButton}
        >
          <Text style={styles.showText}>
            {showConfirm ? t('Hide') : t('Show')}
          </Text>
        </Pressable>
      </View>
      {!!errors.confirmPassword && (
        <Text style={styles.fieldError}>{t(errors.confirmPassword)}</Text>
      )}

      {!!serverError && (
        <View style={styles.bannerError}>
          <Text style={styles.bannerErrorText}>{t(serverError)}</Text>
        </View>
      )}

      <PrimaryButton
        loading={submitting}
        title={submitting ? t('Updating…') : t('Update Password')}
        onPress={handleSubmit}
        disabled={submitting}
        style={styles.continueButton}
      />
    </View>
  );
}
