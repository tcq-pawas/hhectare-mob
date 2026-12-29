import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import {
  maskIdentifier,
  validateAndNormalizeIdentifier,
  validatePasswordStrength,
} from '../src/screens/auth/authValidation';
import { UnifiedLoginScreen } from '../src/screens/auth/UnifiedLoginScreen';
import * as authApi from '../src/services/api/auth';

jest.mock('../src/services/api/auth', () => {
  const actual = jest.requireActual('../src/services/api/auth');
  return {
    ...actual,
    checkIdentifier: jest.fn(),
    login: jest.fn(),
    register: jest.fn(),
    verifyOtp: jest.fn(),
    resendOtp: jest.fn(),
    forgotPassword: jest.fn(),
    resetPassword: jest.fn(),
  };
});

describe('authValidation', () => {
  it('normalizes email and Indian mobile numbers', () => {
    expect(validateAndNormalizeIdentifier('  PrAmOd@Example.COM ')).toEqual({
      valid: true,
      normalized: 'pramod@example.com',
      channel: 'email',
    });
    expect(validateAndNormalizeIdentifier('98765 43210')).toEqual({
      valid: true,
      normalized: '+919876543210',
      channel: 'sms',
    });
    expect(validateAndNormalizeIdentifier('+91 98765-43210')).toEqual({
      valid: true,
      normalized: '+919876543210',
      channel: 'sms',
    });
    expect(validateAndNormalizeIdentifier('12345').valid).toBe(false);
  });

  it('masks identifiers and checks password strength', () => {
    expect(maskIdentifier('pramod@gmail.com')).toBe('pr****@gmail.com');
    expect(maskIdentifier('+919876543210')).toBe('+91 ******3210');
    expect(validatePasswordStrength('short1')).not.toBeNull();
    expect(validatePasswordStrength('onlyletters')).not.toBeNull();
    expect(validatePasswordStrength('Hhectare2026')).toBeNull();
  });
});

describe('UnifiedLoginScreen 2-step flow', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const findButtonByText = (
    root: ReactTestRenderer.ReactTestInstance,
    label: string,
  ) =>
    root.findAll(
      node =>
        typeof node.props?.onPress === 'function' &&
        node
          .findAllByType(require('react-native').Text)
          .some(t => t.props.children === label),
    )[0];

  it('renders only identifier input and Continue on initial step', async () => {
    let renderer: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(
        <UnifiedLoginScreen onBack={jest.fn()} onContinue={jest.fn()} />,
      );
    });
    const root = renderer!.root;
    const textInputs = root.findAllByType(require('react-native').TextInput);
    expect(textInputs).toHaveLength(1);
    expect(textInputs[0].props.accessibilityLabel).toBe(
      'Email or Mobile Number',
    );
    const allTexts = root
      .findAllByType(require('react-native').Text)
      .map(node => node.props.children);
    expect(allTexts).toContain('Login or Sign Up');
    expect(allTexts).toContain('Continue');
    expect(allTexts).not.toContain('Password');
    await ReactTestRenderer.act(() => {
      renderer!.unmount();
    });
  }, 15000);

  it('routes existing identifier to PasswordStep and logs in', async () => {
    const mockedCheck = authApi.checkIdentifier as jest.Mock;
    const mockedLogin = authApi.login as jest.Mock;
    mockedCheck.mockResolvedValue({ exists: true, verified: true });
    const fakeSession: authApi.AuthSession = {
      access: 'acc',
      refresh: 'ref',
      user: {
        id: 1,
        email: 'anand@example.com',
        name: 'Anand Deshmukh',
        role: 'Buyer',
      },
    };
    mockedLogin.mockResolvedValue(fakeSession);
    const onContinue = jest.fn();

    let renderer: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(
        <UnifiedLoginScreen onBack={jest.fn()} onContinue={onContinue} />,
      );
    });

    const idInput = renderer!.root.findByProps({
      accessibilityLabel: 'Email or Mobile Number',
    });
    await ReactTestRenderer.act(async () => {
      idInput.props.onChangeText('anand@example.com');
    });
    const continueBtn = findButtonByText(renderer!.root, 'Continue');
    expect(continueBtn).toBeDefined();
    await ReactTestRenderer.act(async () => {
      await continueBtn.props.onPress();
    });

    expect(mockedCheck).toHaveBeenCalledWith('anand@example.com');
    const pwInput = renderer!.root.findByProps({
      accessibilityLabel: 'Password',
    });
    await ReactTestRenderer.act(async () => {
      pwInput.props.onChangeText('Hhectare2026');
    });
    const loginBtn = findButtonByText(renderer!.root, 'Login');
    expect(loginBtn).toBeDefined();
    await ReactTestRenderer.act(async () => {
      await loginBtn.props.onPress();
    });

    expect(mockedLogin).toHaveBeenCalledWith(
      { identifier: 'anand@example.com', password: 'Hhectare2026' },
      true,
    );
    expect(onContinue).toHaveBeenCalledWith(fakeSession);

    await ReactTestRenderer.act(() => {
      renderer!.unmount();
    });
  }, 15000);

  async function start(exists: boolean, verified: boolean) {
    const onContinue = jest.fn();
    (authApi.checkIdentifier as jest.Mock).mockResolvedValue({
      exists,
      verified,
    });
    let app!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
      app = ReactTestRenderer.create(
        <UnifiedLoginScreen onBack={jest.fn()} onContinue={onContinue} />,
      );
    });
    const control = (accessibilityLabel: string) =>
      app.root.findByProps({ accessibilityLabel });
    const type = async (label: string, value: string) => {
      await ReactTestRenderer.act(async () => {
        control(label).props.onChangeText(value);
      });
    };
    const press = async (label: string) => {
      await ReactTestRenderer.act(async () => {
        await control(label).props.onPress();
      });
    };
    await type('Email or Mobile Number', '98765 43210');
    await press('Continue');
    return {
      type,
      press,
      control,
      onContinue,
      close: () => ReactTestRenderer.act(() => app.unmount()),
    };
  }

  it('sends an unverified account directly to OTP', async () => {
    const ui = await start(true, false);
    expect(authApi.resendOtp).toHaveBeenCalledWith({
      identifier: '+919876543210',
      purpose: 'register',
    });
    expect(ui.control('Resend OTP').props.disabled).toBe(true);
    await ui.close();
  });

  it.each([
    ['Register as Customer', 'Buyer'],
    ['Partner with us', 'Seller'],
  ])(
    'registers via %s, requires consent and verifies a pasted code',
    async (label, role) => {
      (authApi.register as jest.Mock).mockResolvedValue({
        identifier: '+919876543210',
        channel: 'sms',
      });
      const ui = await start(false, false);
      expect(
        ui.control('Account type Register as Customer').props.accessibilityState
          .selected,
      ).toBe(true);
      for (const old of ['Agent', 'Investor', 'Seller', 'Buyer (Customer)']) {
        expect(() => ui.control('Account type ' + old)).toThrow();
      }
      await ui.press('Account type ' + label);
      await ui.type('Full Name', 'Test Account');
      await ui.type('Password', 'TestPass2');
      await ui.type('Confirm Password', 'TestPass2');
      await ui.press('Create Account');
      expect(authApi.register).not.toHaveBeenCalled();
      await ui.press('Accept Terms and Privacy Policy');
      await ui.press('Create Account');
      expect(authApi.register).toHaveBeenCalledWith(
        expect.objectContaining({
          terms_accepted: true,
          role,
        }),
      );
      const session = {
        access: 'test',
        user: { role, name: 'Test Account' },
      };
      (authApi.verifyOtp as jest.Mock).mockResolvedValue(session);
      await ui.type('OTP digit 1', '12 34-56');
      await ui.press('Verify');
      expect(authApi.verifyOtp).toHaveBeenCalledWith(
        { identifier: '+919876543210', code: '123456', purpose: 'register' },
        true,
      );
      expect(ui.onContinue).toHaveBeenCalledWith(session);
      await ui.close();
    },
  );

  it('uses the reset token and returns to password login', async () => {
    (authApi.forgotPassword as jest.Mock).mockResolvedValue({
      identifier: '+919876543210',
      channel: 'sms',
    });
    (authApi.verifyOtp as jest.Mock).mockResolvedValue({ reset_token: 'test' });
    (authApi.resetPassword as jest.Mock).mockResolvedValue({ message: 'Done' });
    const ui = await start(true, true);
    await ui.press('Forgot Password');
    await ui.type('OTP digit 1', '123456');
    await ui.press('Verify');
    await ui.type('New Password', 'TestPass2');
    await ui.type('Confirm New Password', 'TestPass2');
    await ui.press('Update Password');
    expect(authApi.resetPassword).toHaveBeenCalledWith(
      expect.objectContaining({ reset_token: 'test' }),
    );
    expect(ui.control('Password').props.value).toBe('');
    expect(ui.onContinue).not.toHaveBeenCalled();
    await ui.close();
  });

  it('reports network, credentials and server validation errors', () => {
    const error = { isAxiosError: true };
    expect(authApi.getAuthErrorMessage(error)).toContain('reach the server');
    expect(
      authApi.getAuthErrorMessage({ ...error, response: { status: 401 } }),
    ).toContain('incorrect');
    expect(
      authApi.getAuthErrorMessage({
        ...error,
        response: { status: 400, data: { phone: ['Invalid phone'] } },
      }),
    ).toBe('Invalid phone');
  });
});
