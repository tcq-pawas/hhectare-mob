import { usePreferences } from '../context/Preferences';
import { colors } from './index';

const foreground: Record<string, string> = {
  [colors.text]: '#F1F6F2',
  [colors.primary]: '#A1E6C3',
  [colors.primaryLight]: '#82DAB0',
  [colors.textMuted]: '#B3C5BB',
  [colors.error]: '#FFA59A',
  [colors.success]: '#92E2AB',
  [colors.warning]: '#F3D38C',
  '#576D61': '#B3C5BB',
  '#89938C': '#B3C5BB',
  '#52665C': '#B3C5BB',
  '#064638': '#A1E6C3',
  '#245C45': '#A1E6C3',
  '#347355': '#A1E6C3',
  '#B34D48': '#FFA59A',
};
const backgrounds: Record<string, string> = {
  'rgba(255,255,255,0.93)': '#263D34',
  'rgba(255,255,255,0.95)': '#1B2B25',
  white: '#1B2B25',
  '#fff': '#1B2B25',
  [colors.surface]: '#1B2B25',
  [colors.background]: '#101B17',
  [colors.surfaceVariant]: '#263830',
  [colors.primarySoft]: '#223F34',
  [colors.accentSoft]: '#423821',
  [colors.border]: '#354B41',
  [colors.primary]: '#14543F',
  '#FBFAF6': '#182821',
  '#D8DED8': '#405D50',
  '#FBECE9': '#502E2B',
  '#FFF1C7': '#423821',
};
const cache = new WeakMap<object, object>();
export function useForeground() {
  const { dark } = usePreferences();
  return (value: string) => (dark ? foreground[value] ?? value : value);
}
// StyleSheet definitions are immutable. Build each dark counterpart once.
export function useStyles<T extends Record<string, object>>(base: T): T {
  const { dark } = usePreferences();
  if (!dark) return base;
  const cached = cache.get(base);
  if (cached) return cached as T;
  const result = Object.fromEntries(
    Object.entries(base).map(([name, style]) => {
      const next: Record<string, unknown> = { ...style };
      for (const [key, value] of Object.entries(next)) {
        if (typeof value !== 'string') continue;
        if (key === 'color' && name !== 'buttonTextGold')
          next[key] = foreground[value] ?? value;
        if (key === 'backgroundColor')
          next[key] =
            backgrounds[value] ??
            (/^#(?:D[0-9A-F]|E[0-5])[A-F0-9]{4}$/.test(value)
              ? '#294137'
              : value);
        if (/^border.*Color$/.test(key))
          next[key] =
            value === colors.primary || value === colors.primaryLight
              ? '#72B995'
              : '#3B5147';
      }
      return [name, next];
    }),
  );
  cache.set(base, result);
  return result as T;
}
