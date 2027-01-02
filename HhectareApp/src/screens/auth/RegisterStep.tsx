import { usePreferences } from '../../context/Preferences';
import { useStyles, useForeground } from '../../theme/useStyles';
import { ProfilePhotoPicker } from './ProfilePhotoPicker';
import type { ProfilePhoto } from '../../services/api/auth';
import React, { ComponentRef, useRef, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { PrimaryButton } from '../../components/ui';
import { getAuthErrorMessage, register } from '../../services/api/auth';
import { colors } from '../../theme';
import { Handshake, UserRoundPlus } from 'lucide-react-native';
import {
  IdentifierChannel,
  isValidEmail,
  normalizeIndianPhone,
  validatePasswordStrength,
} from './authValidation';
import { styles as baseStyles } from './UnifiedLoginScreen.styles';

const ROLE_OPTIONS = [
  { value: 'Buyer', label: 'Register as Customer', icon: UserRoundPlus },
  { value: 'Seller', label: 'Partner with us', icon: Handshake },
] as const;

export function RegisterStep({
  identifier,
  channel,
  onChangeIdentifier,
  onRegistered,
}: {
  identifier: string;
  channel: IdentifierChannel;
  onChangeIdentifier: () => void;
  onRegistered: (params: {
    identifier: string;
    channel: IdentifierChannel;
    notice: string;
  }) => void;
}) {
  const { t } = usePreferences();
  const styles = useStyles(baseStyles);
  const ink = useForeground();
  const [role, setRole] =
    useState<(typeof ROLE_OPTIONS)[number]['value']>('Buyer');
  const [photo, setPhoto] = useState<ProfilePhoto>();
  const [fullName, setFullName] = useState('');
  const [secondaryContact, setSecondaryContact] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const secondaryRef = useRef<ComponentRef<typeof TextInput>>(null);
  const passwordRef = useRef<ComponentRef<typeof TextInput>>(null);
  const confirmRef = useRef<ComponentRef<typeof TextInput>>(null);

  const clearError = (key: string) => {
    setErrors(current => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  };

  const handleCreateAccount = async () => {
    if (submitting) return;
    setServerError(null);
    const nextErrors: Record<string, string> = {};

    const cleanedName = fullName.trim();
    if (cleanedName.length < 2) {
      nextErrors.name = 'Enter your full name (at least 2 characters).';
    }

    let optionalEmail: string | undefined;
    let optionalPhone: string | undefined;
    const trimmedSecondary = secondaryContact.trim();
    if (trimmedSecondary) {
      if (channel === 'email') {
        const phone = normalizeIndianPhone(trimmedSecondary);
        if (!phone) {
          nextErrors.secondary = 'Enter a valid 10-digit Indian mobile number.';
        } else {
          optionalPhone = phone;
        }
      } else {
        if (!isValidEmail(trimmedSecondary)) {
          nextErrors.secondary = 'Enter a valid email address.';
        } else {
          optionalEmail = trimmedSecondary.toLowerCase();
        }
      }
    }

    const pwIssue = validatePasswordStrength(password);
    if (pwIssue) {
      nextErrors.password = pwIssue;
    }
    if (!confirmPassword || password !== confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }
    if (!acceptedTerms) {
      nextErrors.terms =
        'Please accept the Terms & Privacy Policy to continue.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const response = await register({
        role,
        name: cleanedName,
        ...(photo ? { profile_photo: photo } : {}),
        terms_accepted: acceptedTerms,
        identifier,
        ...(optionalEmail ? { email: optionalEmail } : {}),
        ...(optionalPhone ? { phone: optionalPhone } : {}),
        password,
        password2: confirmPassword,
      });
      onRegistered({
        identifier: response.identifier || identifier,
        channel: response.channel || channel,
        notice: response.message,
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
        <Text style={styles.pillText}>{t('CREATE ACCOUNT')}</Text>
      </View>
      <Text style={styles.title}>{t('Complete your profile')}</Text>
      <Text style={styles.subtitle}>
        {t('Just a few basic details to set up your Hhectare account.')}
      </Text>

      <ProfilePhotoPicker
        photo={photo}
        onChange={setPhoto}
        disabled={submitting}
      />
      <Text style={[styles.label, styles.firstLabel]}>{t('Account Type')}</Text>
      <View style={styles.roleGrid}>
        {ROLE_OPTIONS.map(option => {
          const selected = role === option.value;
          const Icon = option.icon;
          return (
            <Pressable
              key={option.value}
              onPress={() => setRole(option.value)}
              disabled={submitting}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={`Account type ${option.label}`}
              style={[styles.roleChip, selected && styles.roleChipSelected]}
            >
              <Icon size={21} color={ink(selected ? '#fff' : colors.primary)} />
              <Text
                style={[
                  styles.roleChipText,
                  selected && styles.roleChipTextSelected,
                ]}
              >
                {t(option.label)}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.label}>{t('Full Name')}</Text>
      <TextInput
        value={fullName}
        onChangeText={text => {
          setFullName(text);
          clearError('name');
        }}
        placeholder={t('Your full name')}
        placeholderTextColor={ink(colors.textMuted)}
        autoCapitalize="words"
        autoCorrect={false}
        textContentType="name"
        returnKeyType="next"
        onSubmitEditing={() => secondaryRef.current?.focus()}
        editable={!submitting}
        accessibilityLabel={t('Full Name')}
        style={[styles.input, errors.name ? styles.inputError : null]}
      />
      {!!errors.name && <Text style={styles.fieldError}>{t(errors.name)}</Text>}

      <View style={[styles.identifierBanner, styles.consentBanner]}>
        <View style={styles.consentCopy}>
          <Text style={[styles.hintText, styles.consentHint]}>
            {channel === 'email' ? t('Email Address') : t('Mobile Number')}
          </Text>
          <Text style={styles.identifierBannerText} numberOfLines={1}>
            {identifier}
          </Text>
        </View>
        <Pressable
          onPress={onChangeIdentifier}
          disabled={submitting}
          accessibilityRole="button"
          accessibilityLabel={t('Change email or mobile number')}
          hitSlop={8}
        >
          <Text style={styles.changeLink}>{t('Change')}</Text>
        </Pressable>
      </View>

      <Text style={styles.label}>
        {channel === 'email'
          ? t('Mobile Number (Optional)')
          : t('Email Address (Optional)')}
      </Text>
      <TextInput
        ref={secondaryRef}
        value={secondaryContact}
        onChangeText={text => {
          setSecondaryContact(text);
          clearError('secondary');
        }}
        placeholder={
          channel === 'email' ? '+91 98765 43210' : 'name@example.com'
        }
        placeholderTextColor={ink(colors.textMuted)}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType={channel === 'email' ? 'phone-pad' : 'email-address'}
        returnKeyType="next"
        onSubmitEditing={() => passwordRef.current?.focus()}
        editable={!submitting}
        accessibilityLabel={
          channel === 'email'
            ? t('Optional Mobile Number')
            : t('Optional Email Address')
        }
        style={[styles.input, errors.secondary ? styles.inputError : null]}
      />
      {!!errors.secondary && (
        <Text style={styles.fieldError}>{t(errors.secondary)}</Text>
      )}

      <Text style={styles.label}>{t('Password')}</Text>
      <View
        style={[styles.passwordBox, errors.password ? styles.inputError : null]}
      >
        <TextInput
          ref={passwordRef}
          value={password}
          onChangeText={text => {
            setPassword(text);
            clearError('password');
          }}
          placeholder={t('Create a password')}
          placeholderTextColor={ink(colors.textMuted)}
          secureTextEntry={!showPassword}
          autoCapitalize="none"
          textContentType="newPassword"
          returnKeyType="next"
          onSubmitEditing={() => confirmRef.current?.focus()}
          editable={!submitting}
          accessibilityLabel={t('Password')}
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
      {errors.password ? (
        <Text style={styles.fieldError}>{t(errors.password)}</Text>
      ) : (
        <Text style={styles.hintText}>
          {t('Minimum 8 characters, with at least 1 letter and 1 number.')}
        </Text>
      )}

      <Text style={styles.label}>{t('Confirm Password')}</Text>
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
            clearError('confirmPassword');
          }}
          placeholder={t('Re-enter your password')}
          placeholderTextColor={ink(colors.textMuted)}
          secureTextEntry={!showConfirm}
          autoCapitalize="none"
          textContentType="newPassword"
          returnKeyType="done"
          onSubmitEditing={handleCreateAccount}
          editable={!submitting}
          accessibilityLabel={t('Confirm Password')}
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

      <Pressable
        onPress={() => {
          setAcceptedTerms(current => !current);
          clearError('terms');
        }}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: acceptedTerms }}
        accessibilityLabel={t('Accept Terms and Privacy Policy')}
        style={styles.termsRow}
      >
        <View
          style={[styles.checkbox, acceptedTerms && styles.checkboxChecked]}
        >
          {acceptedTerms && <Text style={styles.checkboxTick}>✓</Text>}
        </View>
        <Text style={styles.rememberText}>
          {t('I agree to Hhectare’s Terms of Service and Privacy Policy.')}
        </Text>
      </Pressable>
      {!!errors.terms && (
        <Text style={styles.fieldError}>{t(errors.terms)}</Text>
      )}

      {!!serverError && (
        <View style={styles.bannerError}>
          <Text style={styles.bannerErrorText}>{t(serverError)}</Text>
        </View>
      )}

      <PrimaryButton
        loading={submitting}
        title={submitting ? t('Creating account…') : t('Create Account')}
        onPress={handleCreateAccount}
        disabled={submitting}
        style={styles.continueButton}
      />
    </View>
  );
}
