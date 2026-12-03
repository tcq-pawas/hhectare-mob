import React, { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomTabs } from '../components/PageHeader';
import { BackendStatus } from '../components/BackendStatus';
import { useAuth } from '../context/AuthContext';
import { useMarketplace } from '../context/MarketplaceContext';
import { UnifiedLoginScreen } from '../screens/auth/UnifiedLoginScreen';
import { BuyerHomeScreen } from '../screens/buyer/BuyerHomeScreen';
import { SavedScreen } from '../screens/buyer/SavedScreen';
import {
  EnquiriesScreen,
  EnquiryDetailScreen,
} from '../screens/common/EnquiriesScreen';
import { LoginRequiredModal } from '../screens/common/LoginRequiredModal';
import { NotificationsScreen } from '../screens/common/NotificationsScreen';
import { ProfileScreen } from '../screens/common/ProfileScreen';
import { SplashScreen } from '../screens/common/SplashScreen';
import { SimpleStateScreen } from '../screens/common/SimpleStateScreen';
import { FiltersScreen } from '../screens/common/FiltersScreen';
import { HelpScreen } from '../screens/common/HelpScreen';
import { LandDetailsScreen } from '../screens/buyer/LandDetailsScreen';
import { SearchResultsScreen } from '../screens/buyer/SearchResultsScreen';
import {
  AddLandScreen,
  ListingDraft,
  PreviewListingScreen,
} from '../screens/seller/AddLandScreens';
import { ListingDetailsScreen } from '../screens/seller/ListingDetailsScreen';
import { ListingsScreen } from '../screens/seller/ListingsScreen';
import { SellerDashboardScreen } from '../screens/seller/SellerDashboardScreen';
import {
  SellerKycScreen,
  SubscriptionPlansScreen,
} from '../screens/seller/SellerToolsScreens';
import { AppRoute, RouteParams } from './routes';
import { colors } from '../theme';

interface RouteState {
  route: AppRoute;
  params: RouteParams;
}

type PendingAction =
  | { type: 'save'; propertyId: string }
  | { type: 'enquiry'; propertyId: string };

function toBrowseCategory(value: string) {
  if (value === 'All Land') return 'All';
  if (value === 'Farm') return 'Farmhouse';
  return value;
}

function toHomeCategory(value: string) {
  if (value === 'All') return 'All Land';
  if (value === 'Farmhouse') return 'Farm';
  return value;
}

export function AppNavigator() {
  const auth = useAuth();
  const data = useMarketplace();
  const [stack, setStack] = useState<RouteState[]>([
    { route: 'BuyerHome', params: {} },
  ]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All Land');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [sort, setSort] = useState('Recommended');
  const [draft, setDraft] = useState<ListingDraft>({
    title: '',
    category: 'Agricultural',
    location: '',
    area: '',
    price: '',
    description: '',
  });
  const [selectedEnquiry, setSelectedEnquiry] = useState('EN-1024');
  const [selectedPropertyId, setSelectedPropertyId] = useState('HH-2481');
  const [loginPromptVisible, setLoginPromptVisible] = useState(false);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(
    null,
  );
  const current = stack[stack.length - 1];

  const navigate = (route: AppRoute, params: RouteParams = {}) =>
    setStack(value => [...value, { route, params }]);
  const back = () =>
    setStack(value =>
      value.length > 1
        ? value.slice(0, -1)
        : [{ route: 'BuyerHome', params: {} }],
    );
  const selectTab = (route: AppRoute) =>
    setStack(value => [...value.slice(0, -1), { route, params: {} }]);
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

  const sendEnquiry = (propertyId: string) => {
    if (!auth.isAuthenticated) {
      requestLogin({ type: 'enquiry', propertyId });
      return;
    }
    data.sendEnquiry(propertyId);
    Alert.alert('Enquiry sent', 'The seller will be in touch with you soon.');
  };

  const continueLogin = async (
    identifier: string,
    password: string,
    rememberMe: boolean,
    newAccountRole: 'Buyer' | 'Seller',
    fullName: string,
  ) => {
    const session = await auth.continueWithCredentials(
      identifier,
      password,
      rememberMe,
      newAccountRole,
      fullName,
    );
    if (pendingAction) {
      setStack(value =>
        value.length > 1
          ? value.slice(0, -1)
          : [{ route: 'BuyerHome', params: {} }],
      );
      if (pendingAction.type === 'save') {
        data.toggleSaved(pendingAction.propertyId);
      } else {
        data.sendEnquiry(pendingAction.propertyId);
        Alert.alert(
          'Enquiry sent',
          'The seller will be in touch with you soon.',
        );
      }
      setPendingAction(null);
      return;
    }
    setStack([
      {
        route: session.user.role === 'Seller' ? 'SellerHome' : 'BuyerHome',
        params: {},
      },
    ]);
  };

  const renderRoute = () => {
    switch (current.route) {
      case 'BuyerHome':
        return (
          <BuyerHomeScreen
            navigate={navigate}
            openProperty={openProperty}
            isAuthenticated={auth.isAuthenticated}
            onLogin={() => navigate('UnifiedLogin')}
            search={search}
            onSearch={setSearch}
            category={category}
            onCategory={setCategory}
            onToggleSave={toggleSaved}
            verifiedOnly={verifiedOnly}
            sort={sort}
          />
        );
      case 'Search':
        return (
          <SearchResultsScreen
            search={search}
            onSearch={setSearch}
            category={toBrowseCategory(category)}
            onCategory={value => setCategory(toHomeCategory(value))}
            onOpenFilters={() => navigate('Filters')}
            onOpenProperty={openProperty}
            navigate={navigate}
            verifiedOnly={verifiedOnly}
            sort={sort}
            onToggleSave={toggleSaved}
          />
        );
      case 'Filters':
        return (
          <FiltersScreen
            category={toBrowseCategory(category)}
            onCategory={value => setCategory(toHomeCategory(value))}
            verified={verifiedOnly}
            onVerified={setVerifiedOnly}
            sort={sort}
            onSort={setSort}
            onApply={back}
            onReset={() => {
              setCategory('All Land');
              setVerifiedOnly(false);
              setSort('Recommended');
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
        return <UnifiedLoginScreen onBack={back} onContinue={continueLogin} />;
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
        return <EnquiryDetailScreen id={selectedEnquiry} onBack={back} />;
      case 'Listings':
        return (
          <ListingsScreen
            navigate={navigate}
            onSelectProperty={setSelectedPropertyId}
          />
        );
      case 'AddLand':
        return <AddLandScreen navigate={navigate} onPreview={setDraft} />;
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
        return <NotificationsScreen navigate={navigate} />;
      case 'Help':
        return <HelpScreen navigate={navigate} />;
      case 'Kyc':
        return <SellerKycScreen navigate={navigate} />;
      case 'Plans':
        return <SubscriptionPlansScreen navigate={navigate} />;
      case 'NoInternet':
        return <SimpleStateScreen kind="offline" navigate={navigate} />;
      case 'EmptyState':
        return <SimpleStateScreen kind="empty" navigate={navigate} />;
      default:
        return (
          <BuyerHomeScreen
            navigate={navigate}
            openProperty={openProperty}
            isAuthenticated={auth.isAuthenticated}
            onLogin={() => navigate('UnifiedLogin')}
            search={search}
            onSearch={setSearch}
            category={category}
            onCategory={setCategory}
            onToggleSave={toggleSaved}
            verifiedOnly={verifiedOnly}
            sort={sort}
          />
        );
    }
  };

  if (auth.isLoading) {
    return (
      <SafeAreaView style={styles.safe}>
        <SplashScreen />
      </SafeAreaView>
    );
  }

  const tabRoutes: AppRoute[] = [
    'BuyerHome',
    'Search',
    'Saved',
    'BuyerEnquiries',
    'SellerHome',
    'Listings',
    'AddLand',
    'SellerEnquiries',
    'Profile',
  ];
  const showTabs = tabRoutes.includes(current.route);

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safe}>
      <View style={styles.app}>
        <BackendStatus state={data.apiStatus} />
        {renderRoute()}
        {showTabs && (
          <BottomTabs
            role={data.role}
            active={current.route}
            onNavigate={selectTab}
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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  app: { flex: 1 },
});
