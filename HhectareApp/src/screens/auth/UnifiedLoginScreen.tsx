import { useStyles } from '../../theme/useStyles';
import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform } from 'react-native';
import { PageHeader } from '../../components/layout/PageHeader';
import { Screen } from '../../components/ui';
import { AuthSession, OtpPurpose } from '../../services/api/auth';
import { IdentifierChannel } from './authValidation';
import { IdentifierStep } from './IdentifierStep';
import { OtpStep } from './OtpStep';
import { PasswordStep } from './PasswordStep';
import { RegisterStep } from './RegisterStep';
import { ResetPasswordStep } from './ResetPasswordStep';
import { styles as baseStyles } from './UnifiedLoginScreen.styles';

type AuthStep =
  | 'IDENTIFIER'
  | 'PASSWORD'
  | 'REGISTER'
  | 'OTP'
  | 'RESET_PASSWORD';

export function UnifiedLoginScreen({
  onBack,
  onContinue,
}: {
  onBack: () => void;
  onContinue: (session: AuthSession) => void;
}) {
  const styles = useStyles(baseStyles);
  const [step, setStep] = useState<AuthStep>('IDENTIFIER');
  const [identifier, setIdentifier] = useState('');
  const [channel, setChannel] = useState<IdentifierChannel>('email');
  const [rememberMe, setRememberMe] = useState(true);
  const [otpPurpose, setOtpPurpose] = useState<OtpPurpose>('register');
  const [otpNotice, setOtpNotice] = useState<string | null>(null);
  const [passwordBanner, setPasswordBanner] = useState<string | null>(null);
  const [resetToken, setResetToken] = useState('');

  const handleHeaderBack = () => {
    if (step === 'IDENTIFIER') {
      onBack();
      return;
    }
    if (step === 'RESET_PASSWORD') {
      setStep('PASSWORD');
      return;
    }
    if (step === 'OTP' && otpPurpose === 'reset') {
      setStep('PASSWORD');
      return;
    }
    setStep('IDENTIFIER');
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.keyboardWrap}
    >
      <Screen key={step} contentStyle={styles.content}>
        <PageHeader title="" onBack={handleHeaderBack} />

        {step === 'IDENTIFIER' && (
          <IdentifierStep
            initialValue={identifier}
            onResolved={({
              identifier: nextId,
              channel: nextChannel,
              exists,
              verified,
              notice,
            }) => {
              setIdentifier(nextId);
              setChannel(nextChannel);
              setPasswordBanner(null);
              setResetToken('');
              if (exists && !verified) {
                setOtpPurpose('register');
                setOtpNotice(notice ?? null);
                setStep('OTP');
                return;
              }
              setStep(exists ? 'PASSWORD' : 'REGISTER');
            }}
          />
        )}

        {step === 'PASSWORD' && (
          <PasswordStep
            identifier={identifier}
            channel={channel}
            infoBanner={passwordBanner}
            rememberMe={rememberMe}
            onToggleRememberMe={() => setRememberMe(value => !value)}
            onChangeIdentifier={() => setStep('IDENTIFIER')}
            onAuthenticated={onContinue}
            onRequireOtp={({
              identifier: targetId,
              channel: targetChannel,
              purpose,
              notice,
            }) => {
              setIdentifier(targetId);
              setChannel(targetChannel);
              setOtpPurpose(purpose);
              setOtpNotice(notice ?? null);
              setStep('OTP');
            }}
          />
        )}

        {step === 'REGISTER' && (
          <RegisterStep
            identifier={identifier}
            channel={channel}
            onChangeIdentifier={() => setStep('IDENTIFIER')}
            onRegistered={({
              identifier: targetId,
              channel: targetChannel,
              notice,
            }) => {
              setIdentifier(targetId);
              setChannel(targetChannel);
              setOtpPurpose('register');
              setOtpNotice(notice);
              setStep('OTP');
            }}
          />
        )}

        {step === 'OTP' && (
          <OtpStep
            identifier={identifier}
            channel={channel}
            purpose={otpPurpose}
            rememberMe={rememberMe}
            notice={otpNotice}
            onChangeIdentifier={() => setStep('IDENTIFIER')}
            onAuthenticated={onContinue}
            onResetVerified={token => {
              setResetToken(token);
              setStep('RESET_PASSWORD');
            }}
          />
        )}

        {step === 'RESET_PASSWORD' && (
          <ResetPasswordStep
            identifier={identifier}
            resetToken={resetToken}
            onCompleted={message => {
              setPasswordBanner(message);
              setStep('PASSWORD');
            }}
          />
        )}
      </Screen>
    </KeyboardAvoidingView>
  );
}
