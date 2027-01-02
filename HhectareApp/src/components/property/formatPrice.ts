export function formatPrice(
  value: number,
  t: (key: string) => string = key => key,
) {
  if (value >= 10_000_000) {
    const crore = (value / 10_000_000).toFixed(
      value % 10_000_000 === 0 ? 0 : 2,
    );
    return `₹${crore.replace(/\.00$/, '')} ${t('Cr')}`;
  }

  if (value >= 100_000) {
    const lakh = (value / 100_000).toFixed(value % 100_000 === 0 ? 0 : 1);
    return `₹${lakh.replace(/\.0$/, '')} ${t('L')}`;
  }

  return `₹${value.toLocaleString('en-IN')}`;
}
