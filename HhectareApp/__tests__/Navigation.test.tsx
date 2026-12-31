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
        ? [
            BuyerHomeScreen,
            SearchResultsScreen,
            SavedScreen,
            EnquiriesScreen,
            ProfileScreen,
          ]
        : [
            SellerDashboardScreen,
            ListingsScreen,
            AddLandScreen,
            EnquiriesScreen,
            ProfileScreen,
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
        if (i === 0) {
          await Renderer.act(async () => {
            app.root
              .findByProps({ accessibilityLabel: 'Open menu' })
              .props.onPress();
          });
          const menu = app.root
            .findAllByType(Modal)
            .find(m => m.props.visible)!;
          for (const item of tabsByRole[role])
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
