import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';
import * as api from '../src/services/api/marketplace';
import { PropertyCard } from '../src/components/ui';
import { Text } from 'react-native';

jest.mock('react-native-safe-area-context', () => ({
  SafeAreaProvider: require('react-native').View,
  SafeAreaView: require('react-native').View,
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

it('keeps local cards visible during an external outage and retries the feed', async () => {
  const local = {
    id: 'local',
    title: 'Local',
    source: 'local',
    category: 'Agricultural',
    area: '1 Acre',
    price: 100,
    image: '',
    media: [],
    location: 'Town',
  };
  const external = {
    ...local,
    id: 'xr-1',
    title: 'External',
    source: 'x-realtors',
  };
  (api.listLocalProperties as jest.Mock).mockResolvedValue([local]);
  (api.listXRealtorsProperties as jest.Mock)
    .mockRejectedValueOnce(new Error('Timeout'))
    .mockResolvedValue({ rows: [external], stale: false });
  let app!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    app = ReactTestRenderer.create(<App />);
  });
  try {
    const cards = () =>
      app.root.findAllByType(PropertyCard).map(card => card.props.property.id);
    expect(cards()).toEqual(['local']);
    const retry = app.root
      .findAllByType(Text)
      .find(text => text.props.children === 'Try again');
    expect(retry).toBeDefined();
    const button = app.root.findAll(
      node =>
        node.props.accessibilityRole === 'button' &&
        !!node.props.onPress &&
        node.findAllByType(Text).some(t => t.props.children === 'Try again'),
    )[0];
    await ReactTestRenderer.act(async () => {
      button.props.onPress();
    });
    expect(cards()).toEqual(['local', 'xr-1']);
  } finally {
    await ReactTestRenderer.act(() => app.unmount());
  }
});

it('shows public cards even if the laptop server is offline', async () => {
  (api.listLocalProperties as jest.Mock).mockRejectedValueOnce(
    new Error('offline'),
  );
  (api.listXRealtorsProperties as jest.Mock).mockResolvedValueOnce({
    rows: [
      {
        id: 'xr-35',
        title: 'Garden',
        source: 'x-realtors',
        category: 'Residential',
        area: '1 Acre',
        price: 450000,
        image: '',
        media: [],
        location: 'Pune',
      },
    ],
    stale: false,
  });
  let app!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    app = ReactTestRenderer.create(<App />);
  });
  try {
    expect(app.root.findByType(PropertyCard).props.property.id).toBe('xr-35');
  } finally {
    await ReactTestRenderer.act(() => app.unmount());
  }
});
