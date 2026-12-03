import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  Enquiry,
  Property,
  UserRole,
  mockEnquiries,
  mockProperties,
} from '../types';
import { useAuth } from './AuthContext';
import * as marketplaceApi from '../services/api/marketplace';

interface MockDataValue {
  apiStatus: 'checking' | 'online' | 'offline';
  role: UserRole;
  properties: Property[];
  enquiries: Enquiry[];
  savedIds: string[];
  toggleSaved: (id: string) => void;
  addProperty: (property: Property) => void;
  sendEnquiry: (propertyId: string) => void;
  updateEnquiry: (id: string, status: Enquiry['status']) => void;
}

const MarketplaceContext = createContext<MockDataValue | null>(null);

export function MarketplaceProvider({ children }: React.PropsWithChildren) {
  const { user, isAuthenticated } = useAuth();
  const role: UserRole = user?.role ?? 'Buyer';
  const [properties, setProperties] = useState(mockProperties);
  const [enquiries, setEnquiries] = useState(mockEnquiries);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [apiStatus, setApiStatus] =
    useState<MockDataValue['apiStatus']>('checking');

  useEffect(() => {
    const checkApi = () =>
      marketplaceApi
        .checkBackend()
        .then(() => setApiStatus('online'))
        .catch(() => setApiStatus('offline'));
    checkApi();
    const interval = setInterval(checkApi, 5000);
    marketplaceApi
      .listProperties()
      .then(remote => {
        if (remote.length) setProperties(remote);
      })
      .catch(() => undefined);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;
    marketplaceApi
      .listProperties()
      // The Django database may be empty during initial setup. Keep the
      // bundled listings visible until the backend has real listings.
      .then(remote => {
        if (remote.length > 0) setProperties(remote);
      })
      .catch(() => undefined);
    marketplaceApi
      .listEnquiries()
      .then(setEnquiries)
      .catch(() => undefined);
    if (role === 'Buyer')
      marketplaceApi
        .listSavedProperties()
        .then(remote => setSavedIds(remote.map(item => item.id)))
        .catch(() => undefined);
  }, [role, isAuthenticated]);

  const value = useMemo<MockDataValue>(
    () => ({
      apiStatus,
      role,
      properties,
      enquiries,
      savedIds,
      toggleSaved: id => {
        const currentlySaved = savedIds.includes(id);
        setSavedIds(current =>
          currentlySaved
            ? current.filter(saved => saved !== id)
            : [...current, id],
        );
        if (role === 'Buyer')
          (currentlySaved
            ? marketplaceApi.unsaveProperty(id)
            : marketplaceApi.saveProperty(id)
          ).catch(() => undefined);
      },
      addProperty: property => {
        setProperties(current => [property, ...current]);
        if (role === 'Seller')
          marketplaceApi
            .createListing(property)
            .then(remote =>
              setProperties(current =>
                current.map(item => (item.id === property.id ? remote : item)),
              ),
            )
            .catch(() => undefined);
      },
      sendEnquiry: propertyId => {
        setEnquiries(current => [
          {
            id: `EN-${1025 + current.length}`,
            propertyId,
            buyer: 'You',
            preview: 'I am interested in this land. Please share more details.',
            date: 'Just now',
            status: 'Pending',
          },
          ...current,
        ]);
        if (role === 'Buyer')
          marketplaceApi
            .createEnquiry(
              propertyId,
              'I am interested in this land. Please share more details.',
            )
            .then(remote =>
              setEnquiries(current => [
                remote,
                ...current.filter(
                  item =>
                    item.propertyId !== propertyId || item.buyer !== 'You',
                ),
              ]),
            )
            .catch(() => undefined);
      },
      updateEnquiry: (id, status) => {
        setEnquiries(current =>
          current.map(item => (item.id === id ? { ...item, status } : item)),
        );
        if (role === 'Seller')
          marketplaceApi.updateEnquiry(id, status).catch(() => undefined);
      },
    }),
    [apiStatus, role, properties, enquiries, savedIds],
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
