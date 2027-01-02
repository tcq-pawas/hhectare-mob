import { usePreferences } from '../../context/Preferences';
import { useStyles, useForeground } from '../../theme/useStyles';
import axios from 'axios';
import React, { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { PrimaryButton } from '../../components/ui';
import {
  checkIdentifier,
  getAuthErrorMessage,
  resendOtp,
} from '../../services/api/auth';
import { colors } from '../../theme';
import {
  IdentifierChannel,
  validateAndNormalizeIdentifier,
} from './authValidation';
import { styles as baseStyles } from './UnifiedLoginScreen.styles';

export function IdentifierStep({
  initialValue,
  onResolved,
}: {
  initialValue: string;
  onResolved: (result: {
    identifier: string;
    channel: IdentifierChannel;
    exists: boolean;
    verified: boolean;
    notice?: string;
  }) => void;
}) {
  const { t } = usePreferences();
  const styles = useStyles(baseStyles);
  const ink = useForeground();
  const [value, setValue] = useState(initialValue);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleContinue = async () => {
    if (submitting) return;
    setServerError(null);
    const check = validateAndNormalizeIdentifier(value);
    if (!check.valid) {
      setFieldError(check.error ?? t('Enter a valid email or mobile number.'));
      return;
    }
    setFieldError(null);
    setSubmitting(true);
    try {
      const response = await checkIdentifier(check.normalized);
      let notice: string | undefined;
      if (response.exists && !response.verified) {
        try {
          const dispatch = await resendOtp({
            identifier: check.normalized,
            purpose: 'register',
          });
          notice = dispatch?.message;
        } catch (error) {
          // A valid code may still be in the inbox after the resend quota runs out.
          if (
            !axios.isAxiosError(error) ||
            error.response?.data?.code !== 'otp_rate_limited'
          )
            throw error;
          notice =
            'Resend limit reached. Enter the most recent code if it is still valid.';
        }
      }
      onResolved({
        notice,
        verified: response.verified,
        identifier: check.normalized,
        channel: check.channel,
        exists: response.exists,
      });
    } catch (error) {
      setServerError(getAuthErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View>
      <Text style={styles.title}>{t('Login or Sign Up')}</Text>
      <Text style={styles.label}>{t('Email or Mobile Number')}</Text>
      <TextInput
        value={value}
        onChangeText={text => {
          setValue(text);
          if (fieldError) setFieldError(null);
          if (serverError) setServerError(null);
        }}
        placeholder={t('name@example.com or +91 98765 43210')}
        placeholderTextColor={ink(colors.textMuted)}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="email-address"
        textContentType="username"
        returnKeyType="done"
        onSubmitEditing={handleContinue}
        editable={!submitting}
        accessibilityLabel={t('Email or Mobile Number')}
        style={[styles.input, fieldError ? styles.inputError : null]}
      />
      {!!fieldError && <Text style={styles.fieldError}>{t(fieldError)}</Text>}

      {!!serverError && (
        <View style={styles.bannerError}>
          <Text style={styles.bannerErrorText}>{t(serverError)}</Text>
        </View>
      )}

      <PrimaryButton
        loading={submitting}
        title={submitting ? t('Checking…') : t('Continue')}
        onPress={handleContinue}
        disabled={submitting}
        style={styles.continueButton}
      />
    </View>
  );
}
