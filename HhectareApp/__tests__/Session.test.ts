import * as Keychain from 'react-native-keychain';
import {
  client,
  saveSession,
  clearSession,
  restoreSession,
} from '../src/services/api/client';
import { tabsByRole } from '../src/navigation/routes';

const adapter = client.defaults.adapter;
afterEach(async () => {
  client.defaults.adapter = adapter;
  await clearSession();
  jest.clearAllMocks();
});

it('restores remembered tokens and uses the correct dashboards', async () => {
  const tokens = { access: 'access', refresh: 'refresh' };
  await saveSession(tokens);
  expect(Keychain.setGenericPassword).toHaveBeenCalledWith(
    'hhectare-session',
    JSON.stringify(tokens),
    expect.anything(),
  );
  (Keychain.getGenericPassword as jest.Mock).mockResolvedValueOnce({
    password: JSON.stringify(tokens),
  });
  expect(await restoreSession()).toEqual(tokens);
  expect(client.defaults.headers.common.Authorization).toBe('Bearer access');
  expect([tabsByRole.Buyer, tabsByRole.Investor].map(t => t[0].route)).toEqual([
    'BuyerHome',
    'BuyerHome',
  ]);
  expect([tabsByRole.Seller, tabsByRole.Agent].map(t => t[0].route)).toEqual([
    'SellerHome',
    'SellerHome',
  ]);
});

it('refreshes concurrent requests without persisting a memory-only session', async () => {
  await saveSession({ access: 'expired', refresh: 'refresh' }, false);
  let count = 0;
  client.defaults.adapter = async config => {
    const success = {
      config,
      status: 200,
      statusText: 'OK',
      headers: {},
      data: {},
    };
    if (config.url === '/auth/refresh/') {
      count++;
      return { ...success, data: { access: 'fresh' } };
    }
    if (config.headers.Authorization === 'Bearer fresh') return success;
    return Promise.reject({ config, response: { status: 401 } });
  };
  await Promise.all([client.get('/auth/me/'), client.get('/saved/')]);
  expect(count).toBe(1);
  expect(Keychain.setGenericPassword).not.toHaveBeenCalled();
  expect(Keychain.resetGenericPassword).toHaveBeenCalled();
});
