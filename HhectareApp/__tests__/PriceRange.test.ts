import {
  ALL_PRICES,
  slidePrice,
  inPriceRange,
} from '../src/screens/buyer/search/priceRange';

test('both handles filter in rupees, inclusive of the endpoints', () => {
  const min = slidePrice(ALL_PRICES, 'min', 0.1);
  const range = slidePrice(min, 'max', 0.25);
  expect(range).toEqual({ min: 2000000, max: 5000000 });
  expect(
    [1999999, 2000000, 2500000, 5000000, 5000001].filter(p =>
      inPriceRange(p, range),
    ),
  ).toEqual([2000000, 2500000, 5000000]);
});
test('open end includes listings above two crore while typed limits stay exact', () => {
  expect(inPriceRange(31000000, ALL_PRICES)).toBe(true);
  expect(inPriceRange(20000001, { min: 0, max: 20000000 })).toBe(false);
  expect(slidePrice({ min: 0, max: 4000000 }, 'max', 1)).toEqual(ALL_PRICES);
});
test('handles stay ordered and can be dragged apart', () => {
  const range = { min: 1000000, max: 2000000 };
  expect(slidePrice(range, 'max', 0).max).toBe(range.min);
  expect(slidePrice(range, 'min', 1).min).toBe(range.max);
});
