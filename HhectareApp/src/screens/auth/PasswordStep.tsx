import axios from 'axios';
import React, { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { PrimaryButton } from '../../components/ui';
import {
  AuthSession,
  forgotPassword,
  getAuthErrorMessage,
  login,
} from '../../services/api/auth';
import { colors } from '../../theme';
import { IdentifierChannel, maskIdentifier } from './authValidation';
import { styles } from './UnifiedLoginScreen.styles';

export function PasswordStep({
  identifier,
  channel,
  infoBanner,
  rememberMe,
  onToggleRememberMe,
  onChangeIdentifier,
  onAuthenticated,
  onRequireOtp,
}: {
  identifier: string;
  channel: IdentifierChannel;
  infoBanner?: string | null;
  rememberMe: boolean;
  onToggleRememberMe: () => void;
  onChangeIdentifier: () => void;
  onAuthenticated: (session: AuthSession) => void;
  onRequireOtp: (params: {
    identifier: string;
    channel: IdentifierChannel;
    purpose: 'register' | 'reset';
    notice?: string;
  }) => void;
}) {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async () => {
    if (submitting) return;
    setServerError(null);
    if (!password) {
      setFieldError('Enter your password.');
      return;
    }
    setFieldError(null);
    setSubmitting(true);
    try {
      const session = await login({ identifier, password }, rememberMe);
      onAuthenticated(session);
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 403) {
        const data = error.response.data as Record<string, unknown> | undefined;
        if (data?.code === 'unverified') {
          onRequireOtp({
            identifier:
              typeof data.identifier === 'string'
                ? data.identifier
                : identifier,
            channel:
              data.channel === 'email' || data.channel === 'sms'
                ? data.channel
                : channel,
            purpose: 'register',
            notice:
              typeof data.detail === 'string'
                ? data.detail
                : 'Your account is not verified yet. Enter the OTP we just sent.',
          });
          return;
        }
      }
      setServerError(getAuthErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    if (submitting) return;
    setServerError(null);
    setFieldError(null);
    setSubmitting(true);
    try {
      const res = await forgotPassword(identifier);
      onRequireOtp({
        identifier: res.identifier || identifier,
        channel: res.channel || channel,
        purpose: 'reset',
        notice: res.message,
      });
    } catch (error) {
      setServerError(getAuthErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View>
      <View style={styles.pill}>
        <Text style={styles.pillText}>WELCOME BACK</Text>
      </View>
      <Text style={styles.title}>Enter your password</Text>
      <Text style={styles.subtitle}>
        Sign in to access your saved plots, enquiries, and listings.
      </Text>

      <View style={styles.identifierBanner}>
        <Text style={styles.identifierBannerText} numberOfLines={1}>
          {maskIdentifier(identifier)}
        </Text>
        <Pressable
          onPress={onChangeIdentifier}
          disabled={submitting}
          accessibilityRole="button"
          accessibilityLabel="Change email or mobile number"
          hitSlop={8}
        >
          <Text style={styles.changeLink}>Change</Text>
        </Pressable>
      </View>

      {!!infoBanner && (
        <View style={styles.bannerSuccess}>
          <Text style={styles.bannerSuccessText}>{infoBanner}</Text>
        </View>
      )}

      <Text style={[styles.label, styles.firstLabel]}>Password</Text>
      <View style={[styles.passwordBox, fieldError ? styles.inputError : null]}>
        <TextInput
          value={password}
          onChangeText={text => {
            setPassword(text);
            if (fieldError) setFieldError(null);
            if (serverError) setServerError(null);
          }}
          placeholder="Enter your password"
          placeholderTextColor={colors.textMuted}
          secureTextEntry={!showPassword}
          autoCapitalize="none"
          textContentType="password"
          returnKeyType="go"
          onSubmitEditing={handleLogin}
          editable={!submitting}
          accessibilityLabel="Password"
          style={styles.passwordInput}
        />
        <Pressable
          onPress={() => setShowPassword(current => !current)}
          accessibilityRole="button"
          accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
          style={styles.showButton}
        >
          <Text style={styles.showText}>{showPassword ? 'Hide' : 'Show'}</Text>
        </Pressable>
      </View>
      {!!fieldError && <Text style={styles.fieldError}>{fieldError}</Text>}

      <View style={styles.optionsRow}>
        <Pressable
          onPress={onToggleRememberMe}
          disabled={submitting}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: rememberMe }}
          style={styles.rememberRow}
        >
          <View style={[styles.checkbox, rememberMe && styles.checkboxChecked]}>
            {rememberMe && <Text style={styles.checkboxTick}>✓</Text>}
          </View>
          <Text style={styles.rememberText}>Remember me</Text>
        </Pressable>
        <Pressable
          onPress={handleForgotPassword}
          disabled={submitting}
          accessibilityRole="button"
          accessibilityLabel="Forgot Password"
          hitSlop={8}
        >
          <Text style={styles.forgot}>Forgot Password?</Text>
        </Pressable>
      </View>

      {!!serverError && (
        <View style={styles.bannerError}>
          <Text style={styles.bannerErrorText}>{serverError}</Text>
        </View>
      )}

      <PrimaryButton
        loading={submitting}
        title={submitting ? 'Signing in…' : 'Login'}
        onPress={handleLogin}
        disabled={submitting}
        style={styles.continueButton}
      />
    </View>
  );
}
