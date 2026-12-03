export function formatPrice(value: number) {
  if (value >= 10_000_000) {
    const crore = (value / 10_000_000).toFixed(
      value % 10_000_000 === 0 ? 0 : 2,
    );
    return `₹${crore.replace(/\.00$/, '')} Cr`;
  }

  if (value >= 100_000) {
    const lakh = (value / 100_000).toFixed(value % 100_000 === 0 ? 0 : 1);
    return `₹${lakh.replace(/\.0$/, '')} L`;
  }

  return `₹${value.toLocaleString('en-IN')}`;
}
