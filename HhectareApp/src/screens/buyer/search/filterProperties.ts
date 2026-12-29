import { landCategories, Property } from '../../../types';
import { inPriceRange, PriceRange } from './priceRange';
export const browseCategories = ['All', ...landCategories];
export function toBrowseCategory(value: string) {
  if (value === 'All Land') return 'All';
  if (value === 'Farm') return 'Farmhouse';
  return value;
}

export function toHomeCategory(value: string) {
  if (value === 'All') return 'All Land';
  if (value === 'Farmhouse') return 'Farm';
  return value;
}
type SearchOptions = {
  search: string;
  category: string;
  verifiedOnly: boolean;
  sort: string;
  priceRange: PriceRange;
};
export function filterProperties(
  properties: readonly Property[],
  { search, category, verifiedOnly, sort, priceRange }: SearchOptions,
) {
  const term = search.toLowerCase(),
    selected = toBrowseCategory(category);
  const matches = properties.filter(
    item =>
      (selected === 'All' || item.category === selected) &&
      inPriceRange(item.price, priceRange) &&
      (!verifiedOnly || item.verified) &&
      [item.title, item.location, item.category]
        .join(' ')
        .toLowerCase()
        .includes(term),
  );
  if (sort === 'Price: low to high') matches.sort((a, b) => a.price - b.price);
  if (sort === 'Price: high to low') matches.sort((a, b) => b.price - a.price);
  return matches;
}
