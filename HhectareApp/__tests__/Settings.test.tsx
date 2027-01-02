import React from 'react';
import Renderer from 'react-test-renderer';
import { ScrollView, Text, RefreshControl } from 'react-native';
import * as Keychain from 'react-native-keychain';
import App from '../App';
import { BottomTabs } from '../src/components/layout/BottomTabs';
import { PrimaryButton, Field, PropertyCard } from '../src/components/ui';
import { ProfilePhotoPicker } from '../src/screens/auth/ProfilePhotoPicker';
import { useAuth } from '../src/context/AuthContext';
import * as api from '../src/services/api/marketplace';

jest.mock('../src/context/AuthContext', () => ({
  ...jest.requireActual('../src/context/AuthContext'),
  useAuth: jest.fn(),
}));
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaProvider: require('react-native').View,
  SafeAreaView: require('react-native').View,
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
let app: Renderer.ReactTestRenderer;
const saveProfile = jest.fn();
async function mount() {
  await Renderer.act(async () => {
    app = Renderer.create(<App />);
  });
}
async function openMenu(label = 'Open menu') {
  await Renderer.act(async () => {
    app.root.findByProps({ accessibilityLabel: label }).props.onPress();
  });
}
async function profile() {
  await Renderer.act(async () => {
    app.root.findByType(BottomTabs).props.onNavigate('Profile');
  });
}
beforeEach(() => {
  (useAuth as jest.Mock).mockReturnValue({
    isAuthenticated: true,
    isLoading: false,
    user: {
      role: 'Buyer',
      id: 1,
      name: 'Ravi',
      profile_photo: 'data:image/jpeg;base64,abc',
    },
    saveProfile,
  });
});
afterEach(async () => {
  await Renderer.act(() => app.unmount());
});
it('changes both settings independently and restores Hindi and dark mode on restart', async () => {
  await mount();
  await profile();
  expect(app.root.findAllByProps({ accessibilityRole: 'radio' })).toHaveLength(
    0,
  );
  await openMenu();
  async function select(text: string) {
    const button = app.root.findAll(
      b =>
        b.props.accessibilityRole === 'radio' &&
        b.props.accessibilityLabel === text &&
        !!b.props.onPress,
    )[0];
    expect(app.root.findAllByType(Text).map(v => v.props.children)).toContain(
      text,
    );
    await Renderer.act(async () => {
      button.props.onPress();
    });
  }
  const background = () =>
    app.root.findAllByType(ScrollView)[0].props.style.backgroundColor;
  const light = background();
  await select('हिन्दी');
  await select('डार्क');
  expect(background()).not.toBe(light);
  const saved = JSON.stringify({ dark: true, hindi: true });
  expect(Keychain.setGenericPassword).toHaveBeenLastCalledWith(
    'preferences',
    saved,
    { service: 'in.hhectare.preferences' },
  );
  await Renderer.act(() => app.unmount());
  (Keychain.getGenericPassword as jest.Mock).mockResolvedValueOnce({
    password: saved,
  });
  await mount();
  expect(
    app.root
      .findAllByType(Text)
      .some(n => n.props.children === 'अपनी ज़मीन खोजें'),
  ).toBe(true);
  await profile();
  await openMenu('मेन्यू खोलें');
  expect(background()).not.toBe(light);
  await select('English');
  await select('Light');
  expect(background()).toBe(light);
});
it('submits the edited name and explicitly removed photo', async () => {
  await mount();
  await profile();
  const button = (title: string) =>
    app.root.findAllByType(PrimaryButton).find(b => b.props.title === title)!;
  await Renderer.act(async () => {
    button('Edit profile').props.onPress();
  });
  await Renderer.act(async () => {
    app.root.findByType(Field).props.onChangeText('  Ravi Kumar ');
    app.root.findByType(ProfilePhotoPicker).props.onChange(undefined);
  });
  await Renderer.act(async () => {
    await button('Save changes').props.onPress();
  });
  expect(saveProfile).toHaveBeenCalledWith('Ravi Kumar', null);
  expect(button('Edit profile')).toBeDefined();
});
it('retains cards while pulling and waits for feed and saved items', async () => {
  const row = {
    id: '1',
    title: 'Farm',
    category: 'Agricultural',
    source: 'local',
    area: '5 Acres',
    price: 100,
    location: 'Pune',
    media: [],
    image: '',
  };
  (api.listLocalProperties as jest.Mock).mockResolvedValueOnce([row]);
  await mount();
  let resolveFeed!: (rows: unknown[]) => void,
    resolveSaved!: (rows: unknown[]) => void;
  (api.listLocalProperties as jest.Mock).mockReturnValueOnce(
    new Promise(resolve => {
      resolveFeed = resolve;
    }),
  );
  (api.listSavedProperties as jest.Mock).mockReturnValueOnce(
    new Promise(resolve => {
      resolveSaved = resolve;
    }),
  );
  const control = () => app.root.findByType(RefreshControl);
  await Renderer.act(async () => {
    control().props.onRefresh();
  });
  expect(control().props.refreshing).toBe(true);
  expect(app.root.findByType(PropertyCard).props.property.id).toBe('1');
  await Renderer.act(async () => resolveFeed([{ ...row, id: '2' }]));
  expect(control().props.refreshing).toBe(true);
  await Renderer.act(async () => resolveSaved([]));
  expect(control().props.refreshing).toBe(false);
  expect(app.root.findByType(PropertyCard).props.property.id).toBe('2');
});

it('lets guests access preferences from the drawer without signing in', async () => {
  (useAuth as jest.Mock).mockReturnValue({
    isAuthenticated: false,
    isLoading: false,
    user: null,
  });
  await mount();
  await openMenu();
  expect(
    app.root
      .findByProps({ testID: 'drawer-preferences' })
      .findAllByType(Text)
      .map(v => v.props.children),
  ).toEqual(['Appearance', 'Light', 'Dark', 'Language', 'English', 'हिन्दी']);
});
