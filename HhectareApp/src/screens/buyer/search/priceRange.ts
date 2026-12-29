export type PriceRange = { min: number; max: number | null };
export const ALL_PRICES: PriceRange = { min: 0, max: null };
export const PRICE_LIMIT = 20_000_000;
export const STEP = 100_000;

export function inPriceRange(price: number, { min, max }: PriceRange) {
  return price >= min && (max === null || price <= max);
}

export function slidePrice(
  range: PriceRange,
  side: keyof PriceRange,
  fraction: number,
): PriceRange {
  const value =
    Math.round((Math.max(0, Math.min(1, fraction)) * PRICE_LIMIT) / STEP) *
    STEP;
  return side === 'min'
    ? { ...range, min: Math.min(value, range.max ?? PRICE_LIMIT) }
    : {
        ...range,
        max: value === PRICE_LIMIT ? null : Math.max(range.min, value),
      };
}
