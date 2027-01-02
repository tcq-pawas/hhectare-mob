import { sendSupportMessage } from '../src/services/api/contact';
import { Field } from '../src/components/ui';
import {
  TradeScreen,
  AgentsScreen,
  ContactScreen,
} from '../src/screens/common/MenuPages';
import { HomeHeader } from '../src/components/layout/HomeHeader';
import { UnifiedLoginScreen } from '../src/screens/auth/UnifiedLoginScreen';
import { LineIcon } from '../src/components/ui/LineIcon';
import { Text } from 'react-native';
import * as api from '../src/services/api/marketplace';
import { PrimaryButton } from '../src/components/ui';
import { EnquiryChat } from '../src/screens/common/enquiries/EnquiryChat';
import React from 'react';
import Renderer from 'react-test-renderer';
import { Modal } from 'react-native';
import App from '../App';
import { BottomTabs } from '../src/components/layout/BottomTabs';
import { tabsByRole } from '../src/navigation/routes';
import { useAuth } from '../src/context/AuthContext';
import { BuyerHomeScreen } from '../src/screens/buyer/home/BuyerHomeScreen';
import { SearchResultsScreen } from '../src/screens/buyer/search/SearchResultsScreen';
import { SavedScreen } from '../src/screens/buyer/saved/SavedScreen';
import { SellerDashboardScreen } from '../src/screens/seller/dashboard/SellerDashboardScreen';
import { ListingsScreen } from '../src/screens/seller/listings/ListingsScreen';
import { AddLandScreen } from '../src/screens/seller/add-land/AddLandScreen';
import { EnquiriesScreen } from '../src/screens/common/enquiries/EnquiriesScreen';
import { ProfileScreen } from '../src/screens/common/profile/ProfileScreen';

jest.mock('../src/context/AuthContext', () => ({
  ...jest.requireActual('../src/context/AuthContext'),
  useAuth: jest.fn(),
}));
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaProvider: require('react-native').View,
  SafeAreaView: require('react-native').View,
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

for (const role of ['Buyer', 'Seller'] as const) {
  it('opens each ' + role + ' tab in order', async () => {
    const screens =
      role === 'Buyer'
        ? [BuyerHomeScreen, SearchResultsScreen, SavedScreen, EnquiriesScreen]
        : [
            SellerDashboardScreen,
            ListingsScreen,
            AddLandScreen,
            EnquiriesScreen,
          ];
    (useAuth as jest.Mock).mockReturnValue({
      isAuthenticated: true,
      isLoading: false,
      user: { role, id: 1, name: 'Test', email: 'user@example.com' },
    });
    let app!: Renderer.ReactTestRenderer;
    await Renderer.act(async () => {
      app = Renderer.create(<App />);
    });
    try {
      const tabs = () => app.root.findByType(BottomTabs);
      expect(tabs().props.role).toBe(role);
      expect(tabsByRole[role]).toHaveLength(screens.length);
      for (const [i, tab] of tabsByRole[role].entries()) {
        if (i)
          await Renderer.act(async () => {
            tabs().props.onNavigate(tab.route);
          });
        expect(tabs().props.active).toBe(tab.route);
        expect(app.root.findByType(screens[i])).toBeDefined();
        {
          await Renderer.act(async () => {
            app.root
              .findByProps({ accessibilityLabel: 'Open menu' })
              .props.onPress();
          });
          const menu = app.root
            .findAllByType(Modal)
            .find(m => m.props.visible)!;
          for (const item of [
            ...tabsByRole[role].filter(row => row.route !== 'Search'),
            ...['Profile', 'Buy', 'Sell', 'Agents', 'Contact'].map(label => ({
              label,
            })),
          ])
            expect(
              menu.findByProps({ accessibilityLabel: item.label }),
            ).toBeDefined();
          await Renderer.act(async () => {
            menu.props.onRequestClose();
          });
          expect(
            app.root.findAllByType(Modal).filter(m => m.props.visible),
          ).toHaveLength(0);
        }
      }
      await Renderer.act(async () => {
        app.root
          .findByProps({ accessibilityLabel: 'Open menu' })
          .props.onPress();
      });
      await Renderer.act(async () => {
        app.root
          .findAllByType(Modal)
          .find(m => m.props.visible)!
          .findByProps({ accessibilityLabel: 'Profile' })
          .props.onPress();
      });
      expect(app.root.findByType(ProfileScreen)).toBeDefined();
    } finally {
      await Renderer.act(() => app.unmount());
    }
  });
}

it('opens a signed-in buyer request without another login or a fake seller thread', async () => {
  (useAuth as jest.Mock).mockReturnValue({
    isAuthenticated: true,
    isLoading: false,
    user: { role: 'Buyer', id: 1, name: 'Test' },
  });
  const listing = {
    id: 'xr-25',
    source: 'x-realtors',
    title: 'Test plot',
    category: 'Agricultural',
    location: 'Town',
    seller: 'External owner',
    price: 500000,
    area: '1 Acre',
    image: '',
  };
  (api.listXRealtorsProperties as jest.Mock).mockResolvedValueOnce({
    rows: [listing],
    stale: false,
  });
  (api.createEnquiry as jest.Mock).mockResolvedValueOnce({
    id: 'request-1',
    propertyId: listing.id,
    propertyTitle: listing.title,
    teamRequest: true,
    status: 'Pending',
    date: 'Today',
  });
  let app!: Renderer.ReactTestRenderer;
  await Renderer.act(async () => {
    app = Renderer.create(<App />);
  });
  try {
    await Renderer.act(async () =>
      app.root.findByType(BuyerHomeScreen).props.openProperty(listing.id),
    );
    const press = async (title: string) => {
      await Renderer.act(async () => {
        app.root
          .findAllByType(PrimaryButton)
          .find(button => button.props.title === title)!
          .props.onPress();
      });
    };
    await press('Request details from Hhectare');
    expect(api.createEnquiry).toHaveBeenCalledWith(
      listing.id,
      expect.any(String),
    );
    expect(app.root.findAllByType(EnquiryChat)).toHaveLength(0);
    await press('My enquiries');
    expect(app.root.findByType(EnquiriesScreen)).toBeDefined();
  } finally {
    await Renderer.act(() => app.unmount());
  }
});

it('keeps guest login and profile in the drawer and opens all four destinations', async () => {
  (useAuth as jest.Mock).mockReturnValue({
    isAuthenticated: false,
    isLoading: false,
    user: null,
  });
  let app!: Renderer.ReactTestRenderer;
  await Renderer.act(async () => {
    app = Renderer.create(<App />);
  });
  try {
    const header = app.root.findByType(HomeHeader);
    expect(header.findAllByType(LineIcon).map(icon => icon.props.name)).toEqual(
      ['bell'],
    );
    expect(header.findAllByType(Text).map(text => text.props.children)).toEqual(
      ['Hhectare'],
    );
    expect(
      app.root
        .findByType(BottomTabs)
        .findAllByType(Text)
        .map(text => text.props.children),
    ).toEqual(['Home', 'Explore', 'Saved', 'Enquiries', 'Menu']);
    for (const [label, page] of [
      ['Buy', SearchResultsScreen],
      ['Sell', TradeScreen],
      ['Agents', AgentsScreen],
      ['Contact', ContactScreen],
      ['Profile', ProfileScreen],
      ['Login or sign up', UnifiedLoginScreen],
    ] as const) {
      await Renderer.act(async () => {
        app.root
          .findByProps({ accessibilityLabel: 'Open menu' })
          .props.onPress();
      });
      const menu = app.root.findAllByType(Modal).find(m => m.props.visible)!;
      await Renderer.act(async () => {
        menu.findByProps({ accessibilityLabel: label }).props.onPress();
      });
      expect(app.root.findByType(page)).toBeDefined();
    }
  } finally {
    await Renderer.act(() => app.unmount());
  }
});
it('clears the unread indicator and returns to home from notifications', async () => {
  (useAuth as jest.Mock).mockReturnValue({
    isAuthenticated: false,
    isLoading: false,
    user: null,
  });
  let app!: Renderer.ReactTestRenderer;
  await Renderer.act(async () => {
    app = Renderer.create(<App />);
  });
  try {
    const bell = () =>
      app.root
        .findByType(HomeHeader)
        .findByProps({ accessibilityLabel: 'Notifications' });
    expect(React.Children.toArray(bell().props.children)).toHaveLength(2);
    await Renderer.act(async () => {
      bell().props.onPress();
    });
    for (const label of ['Mark all read', 'Back']) {
      await Renderer.act(async () => {
        app.root.findByProps({ accessibilityLabel: label }).props.onPress();
      });
    }
    expect(React.Children.toArray(bell().props.children)).toHaveLength(1);
  } finally {
    await Renderer.act(() => app.unmount());
  }
});

jest.mock('../src/services/api/contact', () => ({
  sendSupportMessage: jest.fn(),
}));
it('resumes contact after login and confirms a message only on success', async () => {
  const user = {
    role: 'Buyer',
    name: 'Demo',
    id: 123,
    email: 'customer@example.com',
  };
  const auth = {
    isAuthenticated: false,
    isLoading: false,
    user: null,
    applySession: () => {
      (useAuth as jest.Mock).mockReturnValue({
        ...auth,
        isAuthenticated: true,
        user,
      });
    },
  };
  (useAuth as jest.Mock).mockReturnValue(auth);
  let app!: Renderer.ReactTestRenderer;
  await Renderer.act(async () => {
    app = Renderer.create(<App />);
  });
  const press = async (title: string) => {
    await Renderer.act(async () => {
      await app.root
        .findAllByType(PrimaryButton)
        .find(node => node.props.title === title)!
        .props.onPress();
    });
  };
  try {
    await Renderer.act(async () => {
      app.root.findByType(BottomTabs).props.onNavigate('Contact');
    });
    await press('Login or sign up');
    await Renderer.act(async () => {
      app.root.findByType(UnifiedLoginScreen).props.onContinue({ user });
    });
    await Renderer.act(async () => {
      app.root.findByType(Field).props.onChangeText('  Need an agent  ');
    });
    (sendSupportMessage as jest.Mock)
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce(undefined);
    await press('Send message');
    expect(app.root.findByType(Field).props.value).toContain('Need an agent');
    await press('Send message');
    expect(sendSupportMessage).toHaveBeenCalledWith('Need an agent');
    expect(app.root.findAllByType(Text).map(v => v.props.children)).toContain(
      'Your message is in the team inbox.',
    );
  } finally {
    await Renderer.act(() => app.unmount());
  }
});
