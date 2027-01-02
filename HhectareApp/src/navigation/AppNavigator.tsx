import {
  TradeScreen,
  AgentsScreen,
  ContactScreen,
} from '../screens/common/MenuPages';
import { useStyles } from '../theme/useStyles';
import {
  toBrowseCategory,
  toHomeCategory,
} from '../screens/buyer/search/filterProperties';
import { ALL_PRICES } from '../screens/buyer/search/priceRange';
import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomTabs } from '../components/layout/BottomTabs';
import { AuthSession } from '../services/api/auth';
import { useAuth } from '../context/AuthContext';
import { useMarketplace } from '../context/MarketplaceContext';
import { UnifiedLoginScreen } from '../screens/auth/UnifiedLoginScreen';
import { BuyerHomeScreen } from '../screens/buyer/home/BuyerHomeScreen';
import { SavedScreen } from '../screens/buyer/saved/SavedScreen';
import { EnquiriesScreen } from '../screens/common/enquiries/EnquiriesScreen';
import { EnquiryDetailScreen } from '../screens/common/enquiries/EnquiryDetailScreen';
import { LoginRequiredModal } from '../screens/auth/LoginRequiredModal';
import { NotificationsScreen } from '../screens/common/notifications/NotificationsScreen';
import { ProfileScreen } from '../screens/common/profile/ProfileScreen';
import { SplashScreen } from '../screens/common/states/SplashScreen';
import { SimpleStateScreen } from '../screens/common/states/SimpleStateScreen';
import { FiltersScreen } from '../screens/buyer/search/FiltersScreen';
import { HelpScreen } from '../screens/common/help/HelpScreen';
import { LandDetailsScreen } from '../screens/buyer/details/LandDetailsScreen';
import { SearchResultsScreen } from '../screens/buyer/search/SearchResultsScreen';
import {
  AddLandScreen,
  ListingDraft,
} from '../screens/seller/add-land/AddLandScreen';
import { PreviewListingScreen } from '../screens/seller/add-land/PreviewListingScreen';
import { ListingDetailsScreen } from '../screens/seller/listings/ListingDetailsScreen';
import { ListingsScreen } from '../screens/seller/listings/ListingsScreen';
import { SellerDashboardScreen } from '../screens/seller/dashboard/SellerDashboardScreen';
import { SellerKycScreen } from '../screens/seller/verification/SellerKycScreen';
import { SubscriptionPlansScreen } from '../screens/seller/plans/SubscriptionPlansScreen';
import { AppRoute, RouteParams, tabsByRole } from './routes';
import { colors } from '../theme';

interface RouteState {
  route: AppRoute;
  params: RouteParams;
}

type PendingAction =
  | { type: 'save'; propertyId: string }
  | { type: 'enquiry'; propertyId: string };

export function AppNavigator() {
  const styles = useStyles(baseStyles);
  const auth = useAuth();
  return (
    <SafeAreaView style={styles.safe}>
      {auth.isLoading ? <SplashScreen /> : <MarketplaceNavigator />}
    </SafeAreaView>
  );
}

function MarketplaceNavigator() {
  const styles = useStyles(baseStyles);
  const auth = useAuth();
  const data = useMarketplace();
  const [stack, setStack] = useState<RouteState[]>([
    { route: tabsByRole[data.role][0].route, params: {} },
  ]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All Land');
  const [priceRange, setPriceRange] = useState(ALL_PRICES);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [sort, setSort] = useState('Recommended');
  const [draft, setDraft] = useState<ListingDraft>({
    title: '',
    category: 'Agricultural',
    location: '',
    area: '',
    price: '',
    description: '',
    media: [],
  });
  const [selectedEnquiry, setSelectedEnquiry] = useState('');
  const [selectedPropertyId, setSelectedPropertyId] = useState('');
  const [loginPromptVisible, setLoginPromptVisible] = useState(false);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(
    null,
  );
  useEffect(() => {
    if (!auth.isAuthenticated) setStack([{ route: 'BuyerHome', params: {} }]);
  }, [auth.isAuthenticated]);
  const current = stack[stack.length - 1];

  const navigate = (route: AppRoute, params: RouteParams = {}) =>
    setStack(value => [...value, { route, params }]);
  const back = () =>
    setStack(value =>
      value.length > 1
        ? value.slice(0, -1)
        : [{ route: tabsByRole[data.role][0].route, params: {} }],
    );
  const selectTab = (route: AppRoute) => setStack([{ route, params: {} }]);
  const openProperty = (propertyId: string) => {
    setSelectedPropertyId(propertyId);
    navigate('PropertyDetails', { propertyId });
  };

  const requestLogin = (action?: PendingAction) => {
    setPendingAction(action ?? null);
    setLoginPromptVisible(true);
  };

  const toggleSaved = (propertyId: string) => {
    if (!auth.isAuthenticated) {
      requestLogin({ type: 'save', propertyId });
      return;
    }
    data.toggleSaved(propertyId);
  };

  const openNewEnquiry = async (propertyId: string) => {
    const thread =
      data.enquiries.find(
        row => row.teamRequest && row.propertyId === propertyId,
      ) ?? (await data.sendEnquiry(propertyId));
    if (thread) {
      setSelectedEnquiry(thread.id);
      navigate('EnquiryDetail');
    }
  };
  const sendEnquiry = (propertyId: string) => {
    if (!auth.isAuthenticated) {
      requestLogin({ type: 'enquiry', propertyId });
      return;
    }
    openNewEnquiry(propertyId);
  };

  const completeLogin = (session: AuthSession) => {
    auth.applySession(session);
    const nextRoute = tabsByRole[session.user.role][0].route;
    setPendingAction(null);
    if (pendingAction && nextRoute === 'BuyerHome') {
      setStack(value =>
        value.length > 1
          ? value.slice(0, -1)
          : [{ route: tabsByRole[data.role][0].route, params: {} }],
      );
      if (pendingAction.type === 'save') {
        data.toggleSaved(pendingAction.propertyId);
      } else {
        openNewEnquiry(pendingAction.propertyId);
      }
      return;
    }
    const previous = stack[stack.length - 2]?.route;
    const home = { route: nextRoute, params: {} };
    if (previous === 'Contact' || previous === 'Sell') {
      setStack([home, { route: previous, params: {} }]);
    } else setStack([home]);
  };

  const renderRoute = () => {
    switch (current.route) {
      case 'BuyerHome':
        return (
          <BuyerHomeScreen
            navigate={navigate}
            openProperty={openProperty}
            search={search}
            onSearch={setSearch}
            category={category}
            onCategory={setCategory}
            onToggleSave={toggleSaved}
            priceRange={priceRange}
            verifiedOnly={verifiedOnly}
            sort={sort}
          />
        );
      case 'Sell':
        return <TradeScreen back={back} navigate={navigate} />;
      case 'Agents':
        return (
          <AgentsScreen back={back} navigate={navigate} open={openProperty} />
        );
      case 'Contact':
        return <ContactScreen back={back} navigate={navigate} />;
      case 'Search':
        if (data.role === 'Seller' || data.role === 'Agent')
          return <TradeScreen buy back={back} navigate={navigate} />;
        return (
          <SearchResultsScreen
            onClearFilters={() => {
              setPriceRange(ALL_PRICES);
              setVerifiedOnly(false);
              setCategory('All Land');
              setSearch('');
              setSort('Recommended');
            }}
            search={search}
            onSearch={setSearch}
            category={toBrowseCategory(category)}
            onCategory={value => setCategory(toHomeCategory(value))}
            onOpenFilters={() => navigate('Filters')}
            onOpenProperty={openProperty}
            navigate={navigate}
            priceRange={priceRange}
            verifiedOnly={verifiedOnly}
            sort={sort}
            onToggleSave={toggleSaved}
          />
        );
      case 'Filters':
        return (
          <FiltersScreen
            initial={{
              category: toBrowseCategory(category),
              verified: verifiedOnly,
              sort,
              priceRange,
            }}
            onBack={back}
            onApply={filters => {
              setPriceRange(filters.priceRange);
              setCategory(toHomeCategory(filters.category));
              setVerifiedOnly(filters.verified);
              setSort(filters.sort);
              back();
            }}
          />
        );
      case 'PropertyDetails':
        return (
          <LandDetailsScreen
            propertyId={current.params.propertyId ?? ''}
            onBack={back}
            onSendEnquiry={() => sendEnquiry(current.params.propertyId ?? '')}
            onToggleSave={() => toggleSaved(current.params.propertyId ?? '')}
          />
        );
      case 'UnifiedLogin':
        return (
          <UnifiedLoginScreen
            onBack={() => {
              setPendingAction(null);
              back();
            }}
            onContinue={completeLogin}
          />
        );
      case 'Saved':
        return <SavedScreen openProperty={openProperty} navigate={navigate} />;
      case 'BuyerEnquiries':
        return (
          <EnquiriesScreen
            seller={false}
            navigate={navigate}
            onSelect={setSelectedEnquiry}
          />
        );
      case 'SellerHome':
        return (
          <SellerDashboardScreen
            navigate={navigate}
            onSelectProperty={setSelectedPropertyId}
            onSelectEnquiry={setSelectedEnquiry}
          />
        );
      case 'SellerEnquiries':
        return (
          <EnquiriesScreen
            seller
            navigate={navigate}
            onSelect={setSelectedEnquiry}
          />
        );
      case 'EnquiryDetail':
        return (
          <EnquiryDetailScreen
            key={selectedEnquiry}
            id={selectedEnquiry}
            onBack={back}
            onOpenEnquiries={() =>
              selectTab(
                data.role === 'Seller' || data.role === 'Agent'
                  ? 'SellerEnquiries'
                  : 'BuyerEnquiries',
              )
            }
          />
        );
      case 'Listings':
        return (
          <ListingsScreen
            navigate={navigate}
            onSelectProperty={setSelectedPropertyId}
          />
        );
      case 'AddLand':
        return (
          <AddLandScreen
            initialDraft={
              stack[stack.length - 2]?.route === 'PreviewListing'
                ? draft
                : undefined
            }
            navigate={navigate}
            onPreview={setDraft}
          />
        );
      case 'PreviewListing':
        return <PreviewListingScreen draft={draft} navigate={navigate} />;
      case 'ListingDetails':
        return (
          <ListingDetailsScreen
            id={current.params.propertyId ?? selectedPropertyId}
            navigate={navigate}
          />
        );
      case 'Profile':
        return (
          <ProfileScreen
            navigate={navigate}
            onSignOut={async () => {
              await auth.signOut();
              setStack([{ route: 'BuyerHome', params: {} }]);
            }}
          />
        );
      case 'Notifications':
        return <NotificationsScreen onBack={back} />;
      case 'Help':
        return <HelpScreen navigate={navigate} onBack={back} />;
      case 'Kyc':
        return <SellerKycScreen navigate={navigate} />;
      case 'Plans':
        return <SubscriptionPlansScreen navigate={navigate} />;
      case 'NoInternet':
        return <SimpleStateScreen kind="offline" navigate={navigate} />;
      case 'EmptyState':
        return <SimpleStateScreen kind="empty" navigate={navigate} />;
    }
  };

  const showTabs =
    current.route === 'Profile' ||
    current.route === 'Sell' ||
    current.route === 'Agents' ||
    current.route === 'Contact' ||
    Object.values(tabsByRole).some(tabs =>
      tabs.some(tab => tab.route === current.route),
    );

  return (
    <View style={styles.app}>
      {renderRoute()}
      {showTabs && (
        <BottomTabs
          role={data.role}
          active={current.route}
          onNavigate={route =>
            tabsByRole[data.role].some(tab => tab.route === route)
              ? selectTab(route)
              : navigate(route)
          }
        />
      )}
      <LoginRequiredModal
        visible={loginPromptVisible}
        onLogin={() => {
          setLoginPromptVisible(false);
          navigate('UnifiedLogin');
        }}
        onDismiss={() => {
          setLoginPromptVisible(false);
          setPendingAction(null);
        }}
      />
    </View>
  );
}

const baseStyles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  app: { flex: 1 },
});
