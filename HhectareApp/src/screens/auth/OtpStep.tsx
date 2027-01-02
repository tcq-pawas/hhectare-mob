import { usePreferences } from '../../context/Preferences';
import { useStyles } from '../../theme/useStyles';
import React, { ComponentRef, useEffect, useRef, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { PrimaryButton } from '../../components/ui';
import {
  AuthSession,
  OtpPurpose,
  getAuthErrorMessage,
  resendOtp,
  verifyOtp,
} from '../../services/api/auth';
import { IdentifierChannel, maskIdentifier } from './authValidation';
import { styles as baseStyles } from './UnifiedLoginScreen.styles';

const OTP_LENGTH = 6;
const RESEND_SECONDS = 30;

export function OtpStep({
  identifier,
  channel,
  purpose,
  rememberMe,
  notice,
  onChangeIdentifier,
  onAuthenticated,
  onResetVerified,
}: {
  identifier: string;
  channel: IdentifierChannel;
  purpose: OtpPurpose;
  rememberMe: boolean;
  notice?: string | null;
  onChangeIdentifier: () => void;
  onAuthenticated: (session: AuthSession) => void;
  onResetVerified: (resetToken: string) => void;
}) {
  const { t, hindi } = usePreferences();
  const styles = useStyles(baseStyles);
  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(notice ?? null);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const inputRefs = useRef<(ComponentRef<typeof TextInput> | null)[]>([]);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft(current => (current <= 1 ? 0 : current - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [secondsLeft]);

  const handleDigitChange = (index: number, raw: string) => {
    setFieldError(null);
    const cleaned = raw.replace(/\D/g, '');
    if (cleaned.length > 1) {
      const next = Array(OTP_LENGTH).fill('');
      for (let i = 0; i < OTP_LENGTH; i += 1) {
        next[i] = cleaned[i] ?? '';
      }
      setDigits(next);
      const focusIdx = Math.min(cleaned.length, OTP_LENGTH - 1);
      inputRefs.current[focusIdx]?.focus();
      return;
    }

    const next = [...digits];
    next[index] = cleaned;
    setDigits(next);
    if (!raw && index > 0) inputRefs.current[index - 1]?.focus();
    if (cleaned && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (index: number, key: string) => {
    if (key === 'Backspace' && !digits[index] && index > 0) {
      const next = [...digits];
      next[index - 1] = '';
      setDigits(next);
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async () => {
    if (submitting || resending) return;
    const code = digits.join('');
    if (code.length !== OTP_LENGTH) {
      setFieldError('Enter all 6 digits of the verification code.');
      return;
    }
    setFieldError(null);
    setSubmitting(true);
    try {
      const result = await verifyOtp({ identifier, code, purpose }, rememberMe);
      if ('access' in result && result.access) {
        onAuthenticated(result);
      } else if ('reset_token' in result && result.reset_token) {
        onResetVerified(result.reset_token);
      }
    } catch (error) {
      setFieldError(getAuthErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (secondsLeft > 0 || resending || submitting) return;
    setFieldError(null);
    setResending(true);
    try {
      const response = await resendOtp({ identifier, purpose });
      setDigits(Array(OTP_LENGTH).fill(''));
      inputRefs.current[0]?.focus();
      setSecondsLeft(RESEND_SECONDS);
      setInfoMessage(
        response.message || t('A new verification code has been sent.'),
      );
    } catch (error) {
      setFieldError(getAuthErrorMessage(error));
    } finally {
      setResending(false);
    }
  };

  return (
    <View>
      <Text style={styles.title}>
        {purpose === 'reset'
          ? t('Verify Password Reset')
          : t('Verify Your Account')}
      </Text>
      <Text style={styles.subtitle}>
        {hindi
          ? `${maskIdentifier(
              identifier,
            )} पर भेजा गया छह अंकों का कोड दर्ज करें।`
          : `Enter the six-digit ${
              channel === 'email' ? 'email' : 'SMS'
            } code for ${maskIdentifier(identifier)}.`}
      </Text>

      {!!infoMessage && (
        <View style={styles.bannerSuccess}>
          <Text style={styles.bannerSuccessText}>{t(infoMessage)}</Text>
        </View>
      )}

      <Text style={[styles.label, styles.firstLabel]}>
        {t('Verification Code')}
      </Text>
      <View style={styles.otpRow}>
        {digits.map((digit, index) => (
          <TextInput
            key={index}
            ref={el => {
              inputRefs.current[index] = el;
            }}
            value={digit}
            onChangeText={text => handleDigitChange(index, text)}
            onKeyPress={({ nativeEvent }) =>
              handleKeyPress(index, nativeEvent.key)
            }
            keyboardType="number-pad"
            textContentType="oneTimeCode"
            returnKeyType={index === OTP_LENGTH - 1 ? 'done' : 'next'}
            onSubmitEditing={() => {
              if (index === OTP_LENGTH - 1) handleVerify();
            }}
            editable={!submitting && !resending}
            selectTextOnFocus
            accessibilityLabel={`OTP digit ${index + 1}`}
            style={[
              styles.otpBox,
              digit ? styles.otpBoxFilled : null,
              fieldError ? styles.otpBoxError : null,
            ]}
          />
        ))}
      </View>
      {!!fieldError && <Text style={styles.fieldError}>{t(fieldError)}</Text>}

      <View style={styles.resendRow}>
        <Pressable
          onPress={handleResend}
          disabled={secondsLeft > 0 || resending || submitting}
          accessibilityRole="button"
          accessibilityLabel={t('Resend OTP')}
        >
          <Text
            style={[
              styles.resendLink,
              (secondsLeft > 0 || resending) && styles.resendDisabled,
            ]}
          >
            {resending
              ? t('Sending…')
              : secondsLeft > 0
              ? hindi
                ? `${secondsLeft} सेकंड बाद OTP फिर भेजें`
                : `Resend OTP in ${secondsLeft}s`
              : t('Resend OTP')}
          </Text>
        </Pressable>

        <Pressable
          onPress={onChangeIdentifier}
          disabled={submitting || resending}
          accessibilityRole="button"
          accessibilityLabel={t('Change email or mobile number')}
        >
          <Text style={styles.changeLink}>{t('Change email/number')}</Text>
        </Pressable>
      </View>

      <PrimaryButton
        loading={submitting}
        title={submitting ? t('Verifying…') : t('Verify')}
        onPress={handleVerify}
        disabled={submitting || resending}
        style={styles.continueButton}
      />
      <Text style={styles.footer}>
        {t('Code expires in 10 minutes. You can paste all 6 digits at once.')}
      </Text>
    </View>
  );
}
