import {
  filterProperties,
  toHomeCategory,
} from '../src/screens/buyer/search/filterProperties';
import { ALL_PRICES } from '../src/screens/buyer/search/priceRange';
import type { Property } from '../src/types';

const orchard: Property = {
  id: '1',
  title: 'Orchard',
  location: 'Mulshi',
  district: 'Pune',
  category: 'Farmhouse',
  price: 5000000,
  area: '2 Acres',
  verified: true,
  image: '',
  description: '',
  seller: 'Owner',
  views: 0,
  enquiries: 0,
  status: 'Active',
};
const plot: Property = {
  ...orchard,
  id: '2',
  category: 'Residential',
  title: 'Plot',
  price: 2000000,
  verified: false,
};
const listings = [orchard, plot];
const defaults = {
  search: '',
  category: 'All',
  verifiedOnly: false,
  sort: 'Recommended',
  priceRange: ALL_PRICES,
};

it('matches home labels and explore categories consistently', () => {
  for (const category of [
    'All',
    'Farmhouse',
    'Residential',
    'Commercial',
    'Agricultural',
  ]) {
    expect(
      filterProperties(listings, {
        ...defaults,
        category: toHomeCategory(category),
      }),
    ).toEqual(filterProperties(listings, { ...defaults, category }));
  }
  expect(filterProperties(listings, { ...defaults, category: 'Farm' })).toEqual(
    [orchard],
  );
});
it('combines location, verified status and inclusive price bounds', () => {
  expect(
    filterProperties(listings, {
      ...defaults,
      search: 'mULshi',
      verifiedOnly: true,
      priceRange: { min: plot.price, max: orchard.price },
    }),
  ).toEqual([orchard]);
  expect(
    filterProperties(listings, {
      ...defaults,
      priceRange: { min: plot.price, max: orchard.price - 1 },
    }),
  ).toEqual([plot]);
  expect(
    filterProperties(listings, {
      ...defaults,
      search: 'plot',
      verifiedOnly: true,
    }),
  ).toEqual([]);
});
it('sorts both ways without changing the recommended order', () => {
  expect(
    filterProperties(listings, { ...defaults, sort: 'Price: low to high' }),
  ).toEqual([plot, orchard]);
  expect(
    filterProperties([plot, orchard], {
      ...defaults,
      sort: 'Price: high to low',
    }),
  ).toEqual([orchard, plot]);
  expect(filterProperties(listings, defaults)).toEqual([orchard, plot]);
});
