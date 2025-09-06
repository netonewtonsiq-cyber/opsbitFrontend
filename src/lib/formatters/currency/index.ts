export const FormatPriceToUsdCurrencyString = (price?: number | string | null): string => {
  if (!price) return 'N/A';
  const numeric = typeof price === 'string' ? Number(price) : price;
  if (numeric === undefined || Number.isNaN(numeric)) return 'N/A';
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(numeric as number);
};

export const FormatNumberToLocaleString = (value?: number | null): string => {
  if (value === undefined || value === null) return '-';
  return new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 }).format(value);
};
