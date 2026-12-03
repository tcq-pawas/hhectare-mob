import React, { useState } from 'react';
import axios from 'axios';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';
import { PrimaryButton, Screen } from '../../components/ui';
import { PageHeader } from '../../components/PageHeader';
import { colors } from '../../theme';
import { UserRole } from '../../types';
import { styles } from './UnifiedLoginScreen.styles';

export function UnifiedLoginScreen({
  onBack,
  onContinue,
}: {
  onBack: () => void;
  onContinue: (
    identifier: string,
    password: string,
    rememberMe: boolean,
    newAccountRole: UserRole,
    fullName: string,
  ) => Promise<void>;
}) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [newAccountRole, setNewAccountRole] = useState<UserRole>('Buyer');
  const [fullName, setFullName] = useState('');
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const getErrorMessage = (error: unknown) => {
    if (!axios.isAxiosError(error)) {
      return error instanceof Error
        ? error.message
        : 'Please check your details and try again.';
    }
    if (!error.response) {
      return 'Could not reach the Django API. Make sure the backend terminal is running.';
    }

    const response = error.response.data as Record<string, unknown> | string;
    if (!response || typeof response !== 'object') {
      return 'The server could not complete sign in. Check your details and try again.';
    }
    const message =
      response.detail ??
      response.identifier ??
      response.email ??
      response.phone ??
      response.password ??
      response.non_field_errors;
    if (typeof message === 'string') return message;
    if (Array.isArray(message) && typeof message[0] === 'string') {
      return message[0];
    }
    if (error.response.status === 401) {
      return 'Email/mobile number or password is incorrect.';
    }
    return 'The server could not complete sign in. Check your details and try again.';
  };

  const continueLogin = async () => {
    if (!identifier.trim() || !password) {
      Alert.alert(
        'A couple of details needed',
        'Enter your email or mobile number and password.',
      );
      return;
    }
    if (newAccountRole === 'Seller' && !fullName.trim()) {
      Alert.alert('Name required', 'Enter your full name for the Seller account.');
      return;
    }
    setSubmitting(true);
    try {
      await onContinue(identifier.trim(), password, rememberMe, newAccountRole, fullName.trim());
    } catch (error) {
      Alert.alert('Unable to continue', getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Screen contentStyle={styles.content}>
      <PageHeader title="" onBack={onBack} />
      <View style={styles.pill}>
        <Text style={styles.pillText}>NEW OR EXISTING USER</Text>
      </View>
      <Text style={styles.title}>Login or Sign Up</Text>
      <Text style={styles.subtitle}>
        Enter your email or mobile number and password to buy, save plots, or
        manage your account.
      </Text>

      <Text style={styles.label}>I want to create an account as</Text>
      <Pressable
        onPress={() => setRoleMenuOpen(open => !open)}
        accessibilityRole="button"
        accessibilityLabel={`Account type: ${newAccountRole}`}
        accessibilityState={{ expanded: roleMenuOpen }}
        style={styles.rolePicker}
      >
        <Text style={styles.rolePickerText}>{newAccountRole}</Text>
        <Text style={styles.rolePickerArrow}>{roleMenuOpen ? '⌃' : '⌄'}</Text>
      </Pressable>
      {roleMenuOpen && (
        <View style={styles.roleMenu}>
          {(['Buyer', 'Seller'] as UserRole[]).map(role => (
            <Pressable
              key={role}
              onPress={() => {
                setNewAccountRole(role);
                setRoleMenuOpen(false);
              }}
              accessibilityRole="button"
              style={styles.roleOption}
            >
              <Text style={[styles.roleOptionText, newAccountRole === role && styles.roleOptionSelected]}>
                {role}
              </Text>
              {newAccountRole === role && <Text style={styles.roleCheck}>✓</Text>}
            </Pressable>
          ))}
        </View>
      )}

      {newAccountRole === 'Seller' && (
        <>
          <Text style={styles.label}>Full Name</Text>
          <TextInput
            value={fullName}
            onChangeText={setFullName}
            placeholder="e.g. Anand Deshmukh"
            placeholderTextColor={colors.textMuted}
            autoCapitalize="words"
            autoCorrect={false}
            textContentType="name"
            style={[styles.input, styles.nameInput]}
          />
        </>
      )}

      <Text style={styles.label}>Email or Mobile Number</Text>
      <TextInput
        value={identifier}
        onChangeText={setIdentifier}
        placeholder="name@example.com or +91 98765 43210"
        placeholderTextColor={colors.textMuted}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="email-address"
        textContentType="username"
        style={styles.input}
      />

      <Text style={[styles.label, styles.passwordLabel]}>Password</Text>
      <View style={styles.passwordBox}>
        <TextInput
          value={password}
          onChangeText={setPassword}
          placeholder="Enter your password"
          placeholderTextColor={colors.textMuted}
          secureTextEntry={!showPassword}
          autoCapitalize="none"
          textContentType="password"
          style={styles.passwordInput}
          onSubmitEditing={continueLogin}
          returnKeyType="go"
        />
        <Pressable
          onPress={() => setShowPassword(value => !value)}
          accessibilityRole="button"
          accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
          style={styles.showButton}
        >
          <Text style={styles.showIcon}>{showPassword ? '◉' : '◎'}</Text>
          <Text style={styles.showText}>{showPassword ? 'Hide' : 'Show'}</Text>
        </Pressable>
      </View>

      <View style={styles.optionsRow}>
        <Pressable
          onPress={() => setRememberMe(value => !value)}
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
          onPress={() =>
            Alert.alert(
              'Forgot password?',
              'Password reset will be available once email or mobile verification is connected.',
            )
          }
          hitSlop={8}
        >
          <Text style={styles.forgot}>Forgot Password?</Text>
        </Pressable>
      </View>

      <PrimaryButton
        title={submitting ? 'Please wait…' : 'Continue'}
        onPress={continueLogin}
        style={styles.continueButton}
      />
      <Text style={styles.footer}>
        New accounts are created automatically on your first login.
      </Text>
    </Screen>
  );
}
