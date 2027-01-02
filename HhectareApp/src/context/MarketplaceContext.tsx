import { usePreferences } from './Preferences';
import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Alert, AppState } from 'react-native';
import { Enquiry, Property, UserRole } from '../types';
import { useAuth } from './AuthContext';
import * as marketplaceApi from '../services/api/marketplace';

interface MarketplaceContextValue {
  role: UserRole;
  properties: Property[];
  propertiesLoading: boolean;
  propertiesError: string | null;
  notificationsRead: boolean;
  markRead: () => void;
  refreshing: boolean;
  reloadProperties: () => void;
  enquiries: Enquiry[];
  savedIds: string[];
  toggleSaved: (id: string) => void;
  addProperty: (
    property: Property,
    onProgress?: (percent: number) => void,
  ) => Promise<Property>;
  sendEnquiry: (propertyId: string) => Promise<Enquiry | undefined>;
  updateEnquiry: (id: string, status: Enquiry['status']) => void;
}

const MarketplaceContext = createContext<MarketplaceContextValue | null>(null);

export function MarketplaceProvider({ children }: React.PropsWithChildren) {
  const { t } = usePreferences();
  const { user, isAuthenticated } = useAuth();
  const role: UserRole = user?.role ?? 'Buyer';
  // TODO: Route Agent and Investor to dedicated feeds once built.
  const isSellerRole = role === 'Seller' || role === 'Agent';
  const isBuyerRole = role === 'Buyer' || role === 'Investor';
  const [properties, setProperties] = useState<Property[]>([]);
  const [propertiesLoading, setPropertiesLoading] = useState(true);
  const [propertiesError, setPropertiesError] = useState<string | null>(null);
  const [notificationsRead, setNotificationsRead] = useState(false);
  const [feedRefreshing, setFeedRefreshing] = useState(false);
  const [accountRefreshing, setAccountRefreshing] = useState(false);
  const previousScope = useRef('');
  const [propertyReloadKey, setPropertyReloadKey] = useState(0);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);

  useEffect(() => {
    let active = true;
    const scope = String(user?.id) + ':' + isSellerRole;
    if (previousScope.current !== scope) {
      previousScope.current = scope;
      setNotificationsRead(false);
      setProperties([]);
      setPropertiesLoading(true);
    }
    setPropertiesError(null);
    let retry: ReturnType<typeof setTimeout> | undefined;
    const loadProperties = async (localOnly = false) => {
      const local = marketplaceApi.listLocalProperties('', isSellerRole);
      const external =
        isSellerRole || localOnly
          ? Promise.resolve({ rows: [] as Property[], stale: false })
          : marketplaceApi.listXRealtorsProperties();
      // Publish either source immediately. A slow service must not block the other.
      const publish = (rows: Property[], source: 'local' | 'x-realtors') => {
        if (!active) return;
        setProperties(current => {
          const other = current.filter(item => item.source !== source);
          return source === 'local' ? [...rows, ...other] : [...other, ...rows];
        });
        if (rows.length) setPropertiesLoading(false);
      };
      const [localResult, externalResult] = await Promise.allSettled([
        local.then(rows => publish(rows, 'local')),
        external.then(result => {
          if (!localOnly) publish(result.rows, 'x-realtors');
          return result.stale;
        }),
      ]);
      if (!active) return;
      const localFailed = localResult.status === 'rejected';
      const externalFailed = externalResult.status === 'rejected';
      const stale =
        externalResult.status === 'fulfilled' && externalResult.value;
      let warning: string | null = null;
      if (localFailed && (externalFailed || isSellerRole)) {
        warning = 'Could not load listings. Check your connection.';
      } else if (externalFailed) {
        warning = 'X-Realtors is unavailable. Some listings may be missing.';
      } else if (stale) {
        warning =
          'Showing saved X-Realtors results. Prices and availability may have changed.';
      } else if (localFailed) {
        warning =
          'Local listings unavailable. Connect to the Hhectare server to see them.';
      }
      setFeedRefreshing(false);
      setPropertiesError(warning);
      setPropertiesLoading(false);
      if (warning && !isSellerRole) {
        const retryWhenVisible = () => {
          if (!active) return;
          if (AppState.currentState === 'active') {
            loadProperties(localFailed && !externalFailed && !stale);
          } else {
            retry = setTimeout(retryWhenVisible, 60000);
          }
        };
        retry = setTimeout(retryWhenVisible, 60000);
      }
    };
    loadProperties();
    return () => {
      active = false;
      clearTimeout(retry);
    };
  }, [isSellerRole, user?.id, propertyReloadKey]);

  useEffect(() => {
    let active = true;
    if (!isAuthenticated) {
      setAccountRefreshing(false);
      setSavedIds([]);
      setEnquiries([]);
      return () => {
        active = false;
      };
    }
    let loading = false;
    const refresh = async () => {
      if (loading || AppState.currentState === 'background') return;
      loading = true;
      try {
        const rows = await marketplaceApi.listEnquiries(isBuyerRole);
        if (active) setEnquiries(rows);
      } catch {
        // Keep existing conversations when the server is temporarily unavailable.
      } finally {
        loading = false;
      }
    };
    const initial = refresh();
    const refreshTimer = setInterval(refresh, 12000);
    const saved = isBuyerRole
      ? marketplaceApi
          .listSavedProperties()
          .then(remote => {
            if (active) setSavedIds(remote.map(item => item.id));
          })
          .catch(() => undefined)
      : undefined;
    Promise.allSettled([initial, saved]).then(() => {
      if (active) setAccountRefreshing(false);
    });
    return () => {
      active = false;
      clearInterval(refreshTimer);
    };
  }, [isBuyerRole, isAuthenticated, user?.id, propertyReloadKey]);

  const value = useMemo<MarketplaceContextValue>(
    () => ({
      role,
      properties,
      propertiesLoading,
      propertiesError,
      notificationsRead,
      markRead: () => setNotificationsRead(true),
      refreshing: feedRefreshing || accountRefreshing,
      reloadProperties: () => {
        setFeedRefreshing(true);
        setAccountRefreshing(true);
        setPropertyReloadKey(current => current + 1);
      },
      enquiries,
      savedIds,
      toggleSaved: id => {
        const currentlySaved = savedIds.includes(id);
        setSavedIds(current =>
          currentlySaved
            ? current.filter(saved => saved !== id)
            : [...current, id],
        );
        if (isBuyerRole)
          (currentlySaved
            ? marketplaceApi.unsaveProperty(id)
            : marketplaceApi.saveProperty(id)
          ).catch(() => {
            setSavedIds(current =>
              currentlySaved
                ? [...new Set([...current, id])]
                : current.filter(item => item !== id),
            );
            Alert.alert(
              t('Saved places'),
              t('Unable to update saved places. Please try again.'),
            );
          });
      },
      addProperty: async (property, onProgress) => {
        if (!isSellerRole)
          throw new Error(
            'Sign in with a seller or agent account to publish a property.',
          );
        const remote = await marketplaceApi.createListing(property, onProgress);
        setProperties(current => [
          remote,
          ...current.filter(item => item.id !== remote.id),
        ]);
        return remote;
      },
      sendEnquiry: async propertyId => {
        try {
          const remote = await marketplaceApi.createEnquiry(
            propertyId,
            t('I am interested in this land. Please share more details.'),
          );
          setEnquiries(current => [
            remote,
            ...current.filter(item => item.id !== remote.id),
          ]);
          return remote;
        } catch {
          Alert.alert(
            t('Enquiry not sent'),
            t('Check your connection and try again.'),
          );
        }
      },
      updateEnquiry: (id, status) => {
        setEnquiries(current =>
          current.map(item => (item.id === id ? { ...item, status } : item)),
        );
        if (isSellerRole)
          marketplaceApi.updateEnquiry(id, status).catch(() => undefined);
      },
    }),
    [
      t,
      role,
      isSellerRole,
      isBuyerRole,
      properties,
      propertiesLoading,
      propertiesError,
      notificationsRead,
      feedRefreshing,
      accountRefreshing,
      enquiries,
      savedIds,
    ],
  );

  return (
    <MarketplaceContext.Provider value={value}>
      {children}
    </MarketplaceContext.Provider>
  );
}

export function useMarketplace() {
  const value = useContext(MarketplaceContext);
  if (!value)
    throw new Error('useMarketplace must be used inside MarketplaceProvider');
  return value;
}
