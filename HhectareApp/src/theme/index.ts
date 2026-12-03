export const colors = {
  primary: '#0F3D2E',
  primaryLight: '#1F6347',
  primarySoft: '#E7EFEA',
  accent: '#C9A24B',
  accentSoft: '#F4ECD7',
  background: '#F7F5EF',
  surface: '#FFFFFF',
  surfaceVariant: '#F0EFE8',
  text: '#1B2A24',
  textMuted: '#6D7B73',
  border: '#E3E6DF',
  outlineVariant: '#C0C8C3',
  success: '#17703A',
  warning: '#8A6A10',
  error: '#A3321F',
};

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };

export const radius = { input: 12, card: 16, button: 12, sheet: 24, pill: 999 };

export const fonts = {
  heading: 'Georgia',
  body: 'System',
};

export const shadows = {
  card: {
    shadowColor: '#0F3D2E',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
};

export const theme = { colors, spacing, radius, fonts, shadows };
