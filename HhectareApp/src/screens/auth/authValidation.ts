export type IdentifierChannel = 'email' | 'sms';

export function validateAndNormalizeIdentifier(raw: string): {
  valid: boolean;
  normalized: string;
  channel: IdentifierChannel;
  error?: string;
} {
  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      valid: false,
      normalized: '',
      channel: 'email',
      error: 'Enter your email or mobile number.',
    };
  }

  if (trimmed.includes('@')) {
    const email = trimmed.toLowerCase();
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!emailOk) {
      return {
        valid: false,
        normalized: email,
        channel: 'email',
        error: 'Enter a valid email address.',
      };
    }
    return { valid: true, normalized: email, channel: 'email' };
  }

  const normalizedPhone = normalizeIndianPhone(trimmed);
  if (!normalizedPhone) {
    return {
      valid: false,
      normalized: '',
      channel: 'sms',
      error: 'Enter a valid email or 10-digit Indian mobile number.',
    };
  }
  return { valid: true, normalized: normalizedPhone, channel: 'sms' };
}

export function normalizeIndianPhone(raw: string): string | null {
  const compact = raw.replace(/[\s()-]/g, '');
  const match = /^(?:\+?91|0)?([6-9]\d{9})$/.exec(compact);
  return match ? '+91' + match[1] : null;
}

export function isValidEmail(raw: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw.trim().toLowerCase());
}

export function maskIdentifier(identifier: string): string {
  if (identifier.includes('@')) {
    const [local, domain] = identifier.split('@');
    if (!local || !domain) return identifier;
    const prefix = local.slice(0, Math.min(2, local.length));
    return `${prefix}****@${domain}`;
  }
  if (identifier.length >= 10) {
    return `+91 ******${identifier.slice(-4)}`;
  }
  return identifier;
}

export function validatePasswordStrength(password: string): string | null {
  if (password.length < 8) {
    return 'Password must be at least 8 characters.';
  }
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return 'Include at least 1 letter and 1 number.';
  }
  return null;
}
