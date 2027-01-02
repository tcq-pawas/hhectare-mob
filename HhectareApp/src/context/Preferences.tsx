import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useRef,
} from 'react';
import { StatusBar } from 'react-native';
import * as Keychain from 'react-native-keychain';
import { hi } from '../theme/hi';

type Settings = { dark: boolean; hindi: boolean };
const defaults = { dark: false, hindi: false };
const storage = { service: 'in.hhectare.preferences' };
const Preferences = createContext({
  ...defaults,
  t: (key: string) => key,
  change: (_patch: Partial<Settings>) => {},
});
export const usePreferences = () => useContext(Preferences);
export function PreferencesProvider({ children }: React.PropsWithChildren) {
  const [settings, setSettings] = useState(defaults);
  const [ready, setReady] = useState(false);
  const writes = useRef(Promise.resolve());
  useEffect(() => {
    let active = true;
    async function restore() {
      try {
        const saved = await Keychain.getGenericPassword(storage);
        if (active && saved) {
          const parsed = JSON.parse(saved.password);
          setSettings({
            dark: parsed.dark === true,
            hindi: parsed.hindi === true,
          });
        }
      } catch {
        /* First launch or storage unavailable. */
      } finally {
        if (active) setReady(true);
      }
    }
    restore();
    return () => {
      active = false;
    };
  }, []);
  function change(patch: Partial<Settings>) {
    const next = { ...settings, ...patch };
    setSettings(next);
    writes.current = writes.current
      .then(async () => {
        await Keychain.setGenericPassword(
          'preferences',
          JSON.stringify(next),
          storage,
        );
      })
      .catch(() => {});
  }
  if (!ready) return null;
  return (
    <Preferences.Provider
      value={{
        ...settings,
        change,
        t: key =>
          settings.hindi && Object.prototype.hasOwnProperty.call(hi, key)
            ? hi[key]
            : key,
      }}
    >
      <StatusBar barStyle={settings.dark ? 'light-content' : 'dark-content'} />
      {children}
    </Preferences.Provider>
  );
}
